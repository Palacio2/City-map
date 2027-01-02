import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { queueService } from '../services/queueService.js';
import { createJobLogger, logger as serverLogger } from '../utils/logger.js';
import { supabase } from '../utils/supabase.js';
import { loadCities } from './cityQueue.js';
import { collectCity } from './collectCity.js';
import { collectPhotos } from './districtPhotos.js';
import { loadPopulationGrid } from './populationGrid.js';
import { refreshCity } from './refreshCity.js';
import { ensureRegionMap } from './regionMaps.js';
import { calculateScores } from './scoreNextCity.js';

// Smaller towns have too few sales for a price.
const MIN_POPULATION = 10_000;
const CITIES_PER_NIGHT = 30;
// Cities collected in one night become old together too.
const REFRESHED_PER_NIGHT = 15;
/** Far more than are ever due: it only stops an endless loop. */
const TASKS_PER_NIGHT = 200;
// Warsaw time: the bots on the same machine and the sources are the least busy.
const NIGHT = { from: 1, to: 6 };
const CHECK_EVERY_MS = 10 * 60_000;
const HEARTBEAT_MS = 30_000;
const SOURCES = ['osm', 'rcn', 'scraper'];
const GRID_FILE = 'population-grid-2021.csv';

const rpc = async (name, args) => {
    const { data, error } = await supabase.rpc(name, args);
    if (error) throw error;
    return data;
};

async function loadFields() {
    const { data, error } = await supabase.from('fields_config').select('*').eq('is_active', true);
    if (error) throw error;
    return data;
}

const warsawTime = (now) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
}).formatToParts(now).map(({ type, value }) => [type, value]));

/** The night the moment belongs to, or null in the daytime. */
function nightOf(now) {
    const { year, month, day, hour } = warsawTime(now);
    return Number(hour) >= NIGHT.from && Number(hour) < NIGHT.to ? `${year}-${month}-${day}` : null;
}

const withoutGaps = (metrics) => Object.fromEntries(Object.entries(metrics).filter(([, value]) => value != null));

/** Results of collectCity → rows for save_collected_city: metrics apart from the geometry. */
export const toCityRows = ({ rows, geojson }) => rows.map(({ district_id, district_name, is_available, poi_data, ...metrics }, index) => ({
    name: district_name, metrics: withoutGaps(metrics), geo: { geojson: geojson[index], poi_data: poi_data ?? [] },
}));

async function collectNext(cities, grid) {
    // A manual run goes first; waiting for it must not count as a failure of the city.
    if (await queueService.isLocked()) return false;
    const next = await rpc('next_autopilot_city');
    if (!next) return false;
    const city = cities.find(({ terc }) => terc === next.terc);
    const job = { cityName: next.name, autopilot: true };
    let heartbeat;
    try {
        if (!city) throw new Error('міста немає у списку GUS');
        if (!await queueService.acquire(job)) throw new Error('парсер зайнятий ручним запуском');
        heartbeat = setInterval(() => queueService.heartbeat(job).catch(error => serverLogger.error(error.message)), HEARTBEAT_MS);
        const log = createJobLogger(job.jobId, job.leaseToken);
        const fields = await loadFields();
        const pbfFileName = await ensureRegionMap(PARSER_CONFIG.PATHS.DATA_DIR, city.powiat, message => log.info(message));
        const result = await collectCity({ city, fields, grid, pbfFileName, sources: SOURCES }, log);
        await rpc('save_collected_city', { p_terc: city.terc, p_state: result.state, p_problems: result.problems, p_rows: toCityRows(result) });
        log.success(`Місто збережено: ${city.name}, районів ${result.rows.length}, зауважень ${result.problems.length}`);
        await log.forceFlush();
        await queueService.save({ ...job, status: 'completed' });
    } catch (error) {
        serverLogger.error(`[AUTOPILOT] ${next.name}: ${error.message}`);
        await rpc('fail_autopilot_city', { p_terc: next.terc, p_error: error.message });
        if (job.leaseToken) await queueService.save({ ...job, status: 'failed', error: error.message });
    } finally {
        clearInterval(heartbeat);
    }
    return true;
}

/** Takes the next city from `queue` and runs `work` for it as a parser job; false when nothing is due. A failed city is tried again the next night. */
async function processNext(queue, title, work) {
    if (await queueService.isLocked()) return false;
    const next = await rpc(queue);
    if (!next) return false;
    const job = { cityName: next.name, autopilot: true };
    let heartbeat;
    try {
        if (!await queueService.acquire(job)) throw new Error('парсер зайнятий ручним запуском');
        heartbeat = setInterval(() => queueService.heartbeat(job).catch(error => serverLogger.error(error.message)), HEARTBEAT_MS);
        const log = createJobLogger(job.jobId, job.leaseToken);
        log.success(await work(next, message => log.info(message), log));
        await log.forceFlush();
        await queueService.save({ ...job, status: 'completed' });
    } catch (error) {
        serverLogger.error(`[AUTOPILOT] ${title}, ${next.name}: ${error.message}`);
        if (job.leaseToken) await queueService.save({ ...job, status: 'failed', error: error.message });
    } finally {
        clearInterval(heartbeat);
    }
    return true;
}

const scoreNext = (cities) => processNext('next_city_to_score', 'Оцінки', async (next, log) => {
    const city = cities.find(({ name }) => name === next.name);
    if (!city) throw new Error('міста немає у списку GUS');
    const rows = await calculateScores({ db: supabase, cityId: next.id, city }, log);
    await rpc('save_city_scores', { p_city: next.id, p_rows: rows });
    return `Оцінки збережено: ${next.name}, районів ${rows.length}`;
});

const findPhotosNext = () => processNext('next_city_for_photos', 'Фото', async (next, log) => {
    const rows = await collectPhotos({ db: supabase, cityId: next.id }, log);
    await rpc('save_photo_candidates', { p_city: next.id, p_rows: rows });
    return `Фото на перевірку: ${next.name}, районів ${rows.length}`;
});

const refreshNext = (cities) => processNext('next_city_to_refresh', 'Оновлення', async (next, info, log) => {
    const city = cities.find(({ name }) => name === next.name);
    if (!city) throw new Error('міста немає у списку GUS');
    const pbfFileName = await ensureRegionMap(PARSER_CONFIG.PATHS.DATA_DIR, city.powiat, info);
    const { rows, problems, kept, isComplete } = await refreshCity({ db: supabase, cityId: next.id, city, fields: await loadFields(), pbfFileName, sources: SOURCES }, log);
    const saved = await rpc('save_refreshed_city', { p_city: next.id, p_rows: rows, p_problems: problems, p_complete: isComplete });
    return `Цифри оновлено: ${next.name}, районів ${saved}, зауважень ${problems.length}, виправлених людиною чисел збережено ${kept.length}${isComplete ? '' : ', одне з джерел не відповіло'}`;
});

/** Collects a few new cities every night and refreshes the old ones while the switch in the admin panel is on. */
export function startAutopilot() {
    let busy = false;
    let night = null;
    let collected = 0;
    let refreshed = 0;
    const check = async () => {
        const current = nightOf(new Date());
        if (busy || !current) return;
        if (current !== night) [night, collected, refreshed] = [current, 0, 0];
        if (collected >= CITIES_PER_NIGHT && refreshed >= REFRESHED_PER_NIGHT) return;
        busy = true;
        try {
            const { data: settings, error } = await supabase.from('autopilot_settings').select('enabled').single();
            if (error) throw error;
            if (!settings.enabled) return;
            const cities = await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, new Date().getFullYear() - 1, MIN_POPULATION);
            await rpc('sync_autopilot_queue', { p_cities: cities.map(({ terc, name, population }) => ({ terc, name, population })) });
            const grid = await loadPopulationGrid(path.join(PARSER_CONFIG.PATHS.DATA_DIR, GRID_FILE));
            const repeat = async (task) => {
                for (let done = 0; done < TASKS_PER_NIGHT && nightOf(new Date()) && await task(); done++);
            };
            await repeat(() => scoreNext(cities));
            while (collected < CITIES_PER_NIGHT && nightOf(new Date()) && await collectNext(cities, grid)) collected++;
            // The cities of this night should not wait for the next one.
            await repeat(() => scoreNext(cities));
            await repeat(findPhotosNext);
            // New cities go first, the old figures use what is left of the night.
            while (refreshed < REFRESHED_PER_NIGHT && nightOf(new Date()) && await refreshNext(cities)) refreshed++;
            await repeat(() => scoreNext(cities));
        } catch (error) {
            serverLogger.error(`[AUTOPILOT] ${error.message}`);
        } finally {
            busy = false;
        }
    };
    return setInterval(check, CHECK_EVERY_MS);
}

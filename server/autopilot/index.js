import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { queueService } from '../services/queueService.js';
import { createJobLogger, logger as serverLogger } from '../utils/logger.js';
import { supabase } from '../utils/supabase.js';
import { loadCities } from './cityQueue.js';
import { collectCity } from './collectCity.js';
import { loadPopulationGrid } from './populationGrid.js';
import { ensureRegionMap } from './regionMaps.js';

// Smaller towns have too few sales for a price.
const MIN_POPULATION = 10_000;
const CITIES_PER_NIGHT = 15;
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

const warsawTime = (now) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
}).formatToParts(now).map(({ type, value }) => [type, value]));

/** The night the moment belongs to, or null in the daytime. */
export function nightOf(now) {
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
        const { data: fields, error } = await supabase.from('fields_config').select('*').eq('is_active', true);
        if (error) throw error;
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

/** Collects a few new cities every night while the switch in the admin panel is on. */
export function startAutopilot() {
    let busy = false;
    let night = null;
    let collected = 0;
    const check = async () => {
        const current = nightOf(new Date());
        if (busy || !current) return;
        if (current !== night) [night, collected] = [current, 0];
        if (collected >= CITIES_PER_NIGHT) return;
        busy = true;
        try {
            const { data: settings, error } = await supabase.from('autopilot_settings').select('enabled').single();
            if (error) throw error;
            if (!settings.enabled) return;
            const cities = await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, new Date().getFullYear() - 1, MIN_POPULATION);
            await rpc('sync_autopilot_queue', { p_cities: cities.map(({ terc, name, population }) => ({ terc, name, population })) });
            const grid = await loadPopulationGrid(path.join(PARSER_CONFIG.PATHS.DATA_DIR, GRID_FILE));
            while (collected < CITIES_PER_NIGHT && nightOf(new Date()) && await collectNext(cities, grid)) collected++;
        } catch (error) {
            serverLogger.error(`[AUTOPILOT] ${error.message}`);
        } finally {
            busy = false;
        }
    };
    return setInterval(check, CHECK_EVERY_MS);
}

/**
 * Проба оновлення без запису в базу: показує, що змінилося б у вже зібраних містах.
 * node --env-file=.env scripts/trial-refresh.mjs результат.json Місто [Місто ...]
 */
import fs from 'node:fs/promises';
import { loadCities } from '../autopilot/cityQueue.js';
import { refreshCity } from '../autopilot/refreshCity.js';
import { ensureRegionMap } from '../autopilot/regionMaps.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [target, ...names] = process.argv.slice(2);
if (names.length === 0) throw new Error('Вкажіть файл результату й міста');
const directory = PARSER_CONFIG.PATHS.DATA_DIR;
const cities = await loadCities(directory, new Date().getFullYear() - 1, 10_000);
const { data: fields, error } = await supabase.from('fields_config').select('*').eq('is_active', true);
if (error) throw error;
const logger = { log: (message, status = 'INFO') => ['WARNING', 'ERROR'].includes(status) && console.log(`[${status}] ${message}`) };
const results = {};
for (const name of names) {
    const { data: stored, error: failure } = await supabase.from('cities').select('id').eq('name', name).single();
    if (failure) throw failure;
    const city = cities.find(item => item.name === name);
    const startedAt = Date.now();
    const pbfFileName = await ensureRegionMap(directory, city.powiat, message => console.log(message));
    const { districts, rows, problems, kept, isComplete } = await refreshCity({ db: supabase, cityId: stored.id, city, fields, pbfFileName, sources: ['osm', 'rcn', 'scraper'] }, logger);
    const nameOf = new Map(districts.map(district => [district.id, district.name]));
    results[name] = { changes: rows.map(({ id, changes }) => ({ district: nameOf.get(id), changes })), problems, kept, isComplete };
    await fs.writeFile(target, JSON.stringify(results));
    console.log(`${name}: районів ${districts.length}, зі змінами ${rows.filter(({ changes }) => Object.keys(changes).length).length}, зауважень ${problems.length}, чисел людини ${kept.length}, усі джерела: ${isComplete}, ${Math.round((Date.now() - startedAt) / 1000)} с`);
}
process.exit(0);

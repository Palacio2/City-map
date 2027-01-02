/**
 * Замінює невдалий поділ міста на райони одним цілим містом, з цінами й закладами, зібраними для всього міста.
 * node --env-file=.env scripts/make-whole.mjs тека save|trial Місто [Місто ...]
 * У теку спершу пишуться всі теперішні рядки міста (Місто.before.json) і зібране (Місто.whole.json). save замінює місто в базі.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadCities } from '../autopilot/cityQueue.js';
import { collectCity } from '../autopilot/collectCity.js';
import { toCityRows } from '../autopilot/index.js';
import { loadPopulationGrid } from '../autopilot/populationGrid.js';
import { ensureRegionMap } from '../autopilot/regionMaps.js';
import { calculateScores } from '../autopilot/scoreNextCity.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [folder, mode, ...names] = process.argv.slice(2);
if (!folder || !['save', 'trial'].includes(mode) || names.length === 0) throw new Error('Вкажіть теку, режим (save або trial) і міста');
const BY_DISTRICT = ['district_filter_data', 'district_geo_data', 'district_photos', 'district_photo_candidates', 'district_robot_figures'];
// Rows of people: a city that has them is not replaced, deleting its districts would delete them too.
const OF_PEOPLE = ['district_comments', 'favorite_districts', 'user_district_visits', 'user_tracked_districts'];
const ATTEMPTS = 5;
const must = ({ data, error }) => { if (error) throw error; return data; };
const log = (message) => console.log(`  ${message}`);
const dataDirectory = PARSER_CONFIG.PATHS.DATA_DIR;
await fs.mkdir(folder, { recursive: true });

const cities = await loadCities(dataDirectory, new Date().getFullYear() - 1, 10_000);
const fields = must(await supabase.from('fields_config').select('*').eq('is_active', true));
const grid = await loadPopulationGrid(path.join(dataDirectory, 'population-grid-2021.csv'));
for (const name of names) {
    const city = cities.find(item => item.name === name);
    const [stored, ...others] = must(await supabase.from('cities').select('*').eq('name', name));
    if (!city || !stored || others.length > 0) throw new Error(`Немає одного міста "${name}" у GUS і в базі`);
    const before = { cities: [stored], districts: must(await supabase.from('districts').select('*').eq('city_id', stored.id)) };
    const ids = before.districts.map(({ id }) => id);
    for (const table of [...BY_DISTRICT, ...OF_PEOPLE]) before[table] = must(await supabase.from(table).select('*').in('district_id', ids));
    if (OF_PEOPLE.some(table => before[table].length > 0)) throw new Error(`${name}: є дані користувачів, місто не замінено`);
    if ([before.district_filter_data, before.district_geo_data].some(rows => rows.length !== ids.length)) throw new Error(`${name}: копія неповна`);
    // 'wx' refuses to overwrite an earlier copy.
    if (mode === 'save') await fs.writeFile(path.join(folder, `${name}.before.json`), JSON.stringify(before), { flag: 'wx' });

    const pbfFileName = await ensureRegionMap(dataDirectory, city.powiat, log);
    const result = await collectCity({ city, fields, grid, pbfFileName, sources: ['osm', 'rcn', 'scraper'], keepWhole: true }, { log });
    await fs.writeFile(path.join(folder, `${name}.whole.json`), JSON.stringify(result));
    const [row] = result.rows;
    console.log(`${name}: мешканців ${row.population_estimate}, продаж ${row.average_sale_price_sqm}, оренда ${row.average_rent_price}, стан ${result.state}, зауваження ${JSON.stringify(result.problems)}`);
    if (mode !== 'save') continue;
    if (result.state !== 'collected' || !row.average_sale_price_sqm) throw new Error(`${name}: дані сумнівні, місто не замінено`);

    must(await supabase.from('cities').delete().eq('id', stored.id));
    for (let attempt = 1; ; attempt++) {
        const { error } = await supabase.rpc('save_collected_city', { p_terc: city.terc, p_state: result.state, p_problems: result.problems, p_rows: toCityRows(result) });
        if (!error) break;
        if (attempt === ATTEMPTS) throw new Error(`${name}: ${error.message}. Місто видалено, його рядки у ${name}.before.json`);
        await new Promise(resolve => setTimeout(resolve, 3000 * attempt));
    }
    const { id: cityId } = must(await supabase.from('cities').select('id').eq('name', name).single());
    const scores = await calculateScores({ db: supabase, cityId, city }, log);
    must(await supabase.rpc('save_city_scores', { p_city: cityId, p_rows: scores }));
    console.log(`${name}: збережено цілим`);
}
process.exit(0);

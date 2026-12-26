/**
 * Проба мешканців за житловими будинками без запису: node --env-file=.env scripts/trial-residents.mjs результат.json [Місто ...]
 * Без назв бере всі міста, де мешканців районів лише пораховано.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadCities } from '../autopilot/cityQueue.js';
import { loadPopulationGrid, scaleToCity } from '../autopilot/populationGrid.js';
import { ensureRegionMap } from '../autopilot/regionMaps.js';
import { residentsByHomes } from '../autopilot/residents.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [target, ...names] = process.argv.slice(2);
if (!target) throw new Error('Вкажіть файл результату');
const directory = PARSER_CONFIG.PATHS.DATA_DIR;
const firstOf = (value) => Array.isArray(value) ? value[0] : value;
const grid = await loadPopulationGrid(path.join(directory, 'population-grid-2021.csv'));
const cities = await loadCities(directory, new Date().getFullYear() - 1, 10_000);
const { data: stored, error } = await supabase.from('cities').select('id,name').order('name');
if (error) throw error;
const results = {};
for (const { id, name } of stored.filter(city => names.length === 0 || names.includes(city.name))) {
    const { data, error: failure } = await supabase.from('districts')
        .select('id,name,district_geo_data(geojson),district_filter_data(population,population_estimate,registered_population)').eq('city_id', id).order('name');
    if (failure) throw failure;
    const districts = data.map(({ district_geo_data: geo, district_filter_data: figures, ...district }) => ({ ...district, geojson: firstOf(geo).geojson, ...firstOf(figures) }));
    if (districts.length < 2 || (names.length === 0 && districts.every(district => district.registered_population > 0))) continue;
    const city = cities.find(item => item.name === name);
    const mapFile = path.join(directory, await ensureRegionMap(directory, city.powiat, message => console.log(message)));
    const estimates = scaleToCity(await residentsByHomes(mapFile, districts.map(({ geojson }) => geojson), grid), city.population);
    results[name] = districts.map(({ id: district, name: title, population, registered_population: official }, index) => ({ id: district, name: title, official, before: population, after: estimates[index] }));
    await fs.writeFile(target, JSON.stringify(results));
    console.log(name, districts.length);
}
process.exit(0);

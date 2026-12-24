/**
 * Проба автоматичного збору без запису в базу: з бази лише читаються правила полів, результат іде у файл.
 * node --env-file=.env scripts/trial-city.mjs Місто карта.osm.pbf сітка.csv результат.json [osm,gus,rcn,scraper]
 */
import fs from 'node:fs/promises';
import { loadCities } from '../autopilot/cityQueue.js';
import { collectCity } from '../autopilot/collectCity.js';
import { loadPopulationGrid } from '../autopilot/populationGrid.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [name, pbfFileName, gridFile, target, sources = 'osm,gus,rcn,scraper'] = process.argv.slice(2);
if (!target) throw new Error('Вкажіть місто, карту, сітку мешканців і файл результату');

const logger = { log: (message, status = 'INFO') => console.log(`[${status}] ${message}`) };
const year = new Date().getFullYear() - 1;
const city = (await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, year, 10_000)).find(item => item.name === name);
if (!city) throw new Error(`GUS не знає міста "${name}"`);

const { data: fields, error } = await supabase.from('fields_config').select('*').eq('is_active', true);
if (error) throw error;
const startedAt = Date.now();
const result = await collectCity({ city, fields, grid: await loadPopulationGrid(gridFile), pbfFileName, sources: sources.split(',') }, logger);
await fs.writeFile(target, JSON.stringify(result));
console.log(`Стан: ${result.state}. Районів: ${result.rows.length}. Час: ${Math.round((Date.now() - startedAt) / 1000)} с, пам'ять: ${Math.round(process.resourceUsage().maxRSS / 1024)} МБ`);

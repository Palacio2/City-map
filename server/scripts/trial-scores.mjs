/**
 * Проба оцінок без запису: з бази лише читаються райони й ціни, результат іде у файл.
 * node --env-file=.env scripts/trial-scores.mjs Місто результат.json
 */
import fs from 'node:fs/promises';
import { loadCities } from '../autopilot/cityQueue.js';
import { calculateScores } from '../autopilot/scoreNextCity.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [name, target] = process.argv.slice(2);
if (!target) throw new Error('Вкажіть місто і файл результату');
const city = (await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, new Date().getFullYear() - 1, 10_000)).find(item => item.name === name);
if (!city) throw new Error(`GUS не знає міста "${name}"`);
const { data, error } = await supabase.from('cities').select('id').eq('name', name).single();
if (error) throw error;
const startedAt = Date.now();
await fs.writeFile(target, JSON.stringify(await calculateScores({ db: supabase, cityId: data.id, city }, message => console.log(message))));
console.log(`Час: ${Math.round((Date.now() - startedAt) / 1000)} с, пам'ять: ${Math.round(process.resourceUsage().maxRSS / 1024)} МБ`);
process.exit(0);

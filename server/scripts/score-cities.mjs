/**
 * Рахує й записує оцінки «Як тут жити» всім містам, які їх ще не мають, не чекаючи ночі:
 * node --env-file=.env scripts/score-cities.mjs. Міста бере по одному з тієї самої черги, що й нічний робот.
 * Щоб перерахувати вже оцінені міста, назвіть їх: scripts/score-cities.mjs Wrocław Łódź.
 */
import { loadCities } from '../autopilot/cityQueue.js';
import { calculateScores } from '../autopilot/scoreNextCity.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

// The night run starts at one o'clock in Warsaw and must not meet this one.
const LAST_START_HOUR = 0;
const LAST_START_MINUTE = 30;

const rpc = async (name, args) => {
    const { data, error } = await supabase.rpc(name, args);
    if (error) throw error;
    return data;
};
const isNightNear = () => {
    const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
    return (hour === LAST_START_HOUR && minute >= LAST_START_MINUTE) || (hour > LAST_START_HOUR && hour < 7);
};

const cities = await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, new Date().getFullYear() - 1, 10_000);
const names = process.argv.slice(2);
const named = [];
if (names.length) {
    const { data, error } = await supabase.from('cities').select('id, name').in('name', names);
    if (error) throw error;
    const missing = names.filter(name => !data.some(city => city.name === name));
    if (missing.length) throw new Error(`немає в базі: ${missing.join(', ')}`);
    named.push(...data);
}
let failed = 0;
while (!isNightNear()) {
    const next = names.length ? named.shift() : await rpc('next_city_to_score');
    if (!next) break;
    const startedAt = Date.now();
    try {
        const city = cities.find(({ name }) => name === next.name);
        if (!city) throw new Error('міста немає у списку GUS');
        const rows = await calculateScores({ db: supabase, cityId: next.id, city }, message => console.log(message));
        await rpc('save_city_scores', { p_city: next.id, p_rows: rows });
        console.log(`ГОТОВО ${next.name}: районів ${rows.length}, ${Math.round((Date.now() - startedAt) / 1000)} с, пам'ять до ${Math.round(process.resourceUsage().maxRSS / 1024)} МБ`);
    } catch (error) {
        failed++;
        console.log(`ПОМИЛКА ${next.name}: ${error.message}`);
    }
}
console.log(`КІНЕЦЬ, помилок ${failed}`);
process.exit(0);

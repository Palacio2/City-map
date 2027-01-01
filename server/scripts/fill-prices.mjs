/**
 * Дозбирає ціни районам, які їх не мають: продаж з реєстру RCN, оренду — містам, де її немає зовсім. Наявних чисел не змінює.
 * node --env-file=.env scripts/fill-prices.mjs результат.json save|trial [Місто ...]
 * Без назв бере всі міста з пропусками. Ціна, яка вдвічі відрізняється від типової в місті, не записується.
 */
import fs from 'node:fs/promises';
import { isFar, median } from '../autopilot/checks.js';
import { loadCities } from '../autopilot/cityQueue.js';
import { collectFigures } from '../autopilot/collectCity.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { supabase } from '../utils/supabase.js';

const [target, mode, ...names] = process.argv.slice(2);
if (!target || !['save', 'trial'].includes(mode)) throw new Error('Вкажіть файл результату й режим: save або trial');
const SPREAD = 2;
const SALE = 'average_sale_price_sqm';
const RENT = 'average_rent_price';
const firstOf = (value) => Array.isArray(value) ? value[0] : value;
const must = ({ data, error }) => { if (error) throw error; return data; };

const cities = await loadCities(PARSER_CONFIG.PATHS.DATA_DIR, new Date().getFullYear() - 1, 10_000);
const fields = must(await supabase.from('fields_config').select('*').eq('is_active', true));
const stored = must(await supabase.from('cities').select('id,name').order('name'));
const logger = { log: (message, status = 'INFO') => status === 'ERROR' && console.log(`  ${message}`) };
const results = {};
for (const { id: cityId, name } of stored.filter(city => names.length === 0 || names.includes(city.name))) {
    const city = cities.find(item => item.name === name);
    if (!city) continue;
    const districts = must(await supabase.from('districts')
        .select(`id,name,district_geo_data(geojson),district_filter_data(${SALE},${RENT})`).eq('city_id', cityId).order('name'))
        .map(({ id, name: title, district_geo_data: geo, district_filter_data: figures }) => ({ id, name: title, geojson: firstOf(geo)?.geojson, figures: firstOf(figures) ?? {} }));
    const isMissing = (field) => districts.some(({ figures }) => figures[field] == null);
    const sources = [...(isMissing(SALE) ? ['rcn'] : []), ...(districts.every(({ figures }) => figures[RENT] == null) ? ['scraper'] : [])];
    if (sources.length === 0 || districts.some(({ geojson }) => !geojson)) continue;
    try {
        const isWhole = districts.length === 1 && districts[0].name === name;
        const rows = await collectFigures({ city, districts, isWhole, fields, pbfFileName: null, sources }, logger);
        const skipped = [];
        const changes = districts.map(({ id, name: title, figures }, index) => {
            const own = {};
            for (const field of [SALE, RENT]) {
                const now = rows[index][field];
                if (now == null || figures[field] != null) continue;
                const typical = median(districts.map((district, i) => district.figures[field] ?? rows[i][field]));
                if (isFar(now, typical, SPREAD)) skipped.push({ district: title, field, now, typical });
                else own[field] = { from: null, to: now };
            }
            return { id, name: title, changes: own };
        }).filter(({ changes: own }) => Object.keys(own).length > 0);
        if (mode === 'save' && changes.length > 0) {
            must(await supabase.rpc('save_refreshed_city', { p_city: cityId, p_rows: changes.map(({ id, changes: own }) => ({ id, changes: own })), p_problems: [], p_complete: true }));
        }
        results[name] = { sources, districts: districts.length, changes, skipped };
        const count = (field) => changes.filter(({ changes: own }) => own[field]).length;
        console.log(`${name}: районів ${districts.length}, нових цін продажу ${count(SALE)}, оренди ${count(RENT)}, сумнівних ${skipped.length}`);
    } catch (error) {
        results[name] = { error: error.message };
        console.log(`${name}: ${error.message}`);
    }
    await fs.writeFile(target, JSON.stringify(results));
}
process.exit(0);

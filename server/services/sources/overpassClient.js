import { parserHttp } from '../parserHttp.js';

const ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
];

async function queryElements(endpoint, query) {
    const { data } = await parserHttp.post(endpoint, new URLSearchParams({ data: query }).toString(), {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'User-Agent': 'KvartalParser/1.0'
        },
        timeout: 90000
    });
    // Overpass answers 200 with a remark when the query itself timed out or ran out of memory.
    if (!Array.isArray(data?.elements)) throw new Error('Unexpected Overpass response');
    if (/runtime error/i.test(data.remark ?? '')) throw new Error(data.remark);
    return data.elements;
}

/** Tries the public Overpass mirrors in turn; throws only when all of them fail. */
export async function queryOverpass(query, log = () => {}) {
    let lastError;
    for (const endpoint of ENDPOINTS) {
        try {
            return await queryElements(endpoint, query);
        } catch (err) {
            log(`[OSM SCAN] ⚠️ Сервер ${endpoint} не відповів: ${err.message}`);
            lastError = err;
        }
    }
    throw new Error(`OSM API Error: ${lastError.message}`);
}

import { parserHttp } from './parserHttp.js';

const ATTEMPTS = 5;
const PAUSE_MS = 500;
// Overloaded, the service answers with a short error page for a few seconds.
const BUSY_PAUSE_MS = 3000;

/** The state map service drops about every tenth connection, and a city needs dozens of pages. Ten cities stayed without prices because a bad answer was not asked again. */
export async function askGeoportal(url, pause = (ms) => new Promise(resolve => setTimeout(resolve, ms))) {
    for (let attempt = 1; ; attempt++) {
        try {
            const { data } = await parserHttp.get(url, { timeout: 60000, responseType: 'text' });
            if (typeof data !== 'string' || !data.includes('FeatureCollection')) {
                throw Object.assign(new Error(`неочікувана відповідь геопорталу: ${String(data).replace(/\s+/g, ' ').slice(0, 120)}`), { isBusy: true });
            }
            return data;
        } catch (error) {
            const isBusy = error.isBusy || error.response?.status >= 500;
            if ((!isBusy && error.code !== 'ECONNRESET') || attempt === ATTEMPTS) throw error;
            await pause((isBusy ? BUSY_PAUSE_MS : PAUSE_MS) * attempt);
        }
    }
}

import { parserHttp } from './parserHttp.js';

const ATTEMPTS = 5;
const PAUSE_MS = 500;

/** The state map service drops about every tenth connection, and a city needs dozens of pages. A dropped one is asked again, a bad answer is not. */
export async function askGeoportal(url) {
    for (let attempt = 1; ; attempt++) {
        try {
            const { data } = await parserHttp.get(url, { timeout: 60000, responseType: 'text' });
            if (typeof data !== 'string' || !data.includes('FeatureCollection')) throw new Error('неочікувана відповідь геопорталу');
            return data;
        } catch (error) {
            if (error.code !== 'ECONNRESET' || attempt === ATTEMPTS) throw error;
            await new Promise(resolve => setTimeout(resolve, PAUSE_MS * attempt));
        }
    }
}

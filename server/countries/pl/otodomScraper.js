import { supabase } from '../../utils/supabase.js';
import { assertPropertyUrl } from '../../services/outboundPolicy.js';
import { parserHttp } from '../../services/parserHttp.js';
import { typicalPrice } from '../../services/priceStats.js';

const MIN_LISTINGS = 3;
const PAGE_DELAY_MS = 1500;
const RESULTS_PATH = /^\/pl\/wyniki\/(?:sprzedaz|wynajem)\/mieszkanie\/(.+?)\/?$/;

const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function loadPriceLimits() {
    const { data, error } = await supabase.from('scraper_rules').select('min_price, max_price')
        .eq('country_code', 'PL').eq('platform', 'otodom').eq('type', 'rent').eq('is_active', true).single();
    if (error || !data) throw new Error('немає активного правила оренди для Otodom');
    return data;
}

/** Search results are embedded in the page as JSON, so no browser is needed. */
function readSearch(html) {
    const json = typeof html === 'string' && html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const search = json && JSON.parse(json).props?.pageProps?.data?.searchAds;
    if (!Array.isArray(search?.items)) throw new Error('Otodom змінив формат сторінки');
    return search;
}

/** Typical monthly rent of a district; null when there are too few listings. */
export async function scrapeRent(url, maxPages) {
    const source = new URL(assertPropertyUrl(url));
    const location = source.pathname.match(RESULTS_PATH)?.[1];
    if (!location) throw new Error('посилання не веде на пошук квартир в Otodom');
    const limits = await loadPriceLimits();

    const rents = new Map();
    for (let page = 1; page <= maxPages; page++) {
        if (page > 1) await pause(PAGE_DELAY_MS);
        const { data } = await parserHttp.get(`https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/${location}?limit=72&page=${page}`,
            { responseType: 'text', timeout: 30000 });
        const { items, pagination } = readSearch(data);
        for (const item of items) {
            // Otodom adds listings of other districts and whole developments to the results.
            const inDistrict = item.location?.reverseGeocoding?.locations?.some(({ id }) => id === location);
            const { value, currency } = item.totalPrice ?? {};
            if (inDistrict && item.transaction === 'RENT' && item.estate === 'FLAT' && currency === 'PLN'
                && value >= limits.min_price && value <= limits.max_price) rents.set(item.id, value);
        }
        if (page >= (pagination?.totalPages ?? 1)) break;
    }
    return rents.size >= MIN_LISTINGS ? typicalPrice([...rents.values()]) : null;
}

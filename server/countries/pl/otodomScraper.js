import { supabase } from '../../utils/supabase.js';
import { assertPropertyUrl } from '../../services/outboundPolicy.js';
import { parserHttp } from '../../services/parserHttp.js';
import { typicalPrice } from '../../services/priceStats.js';

const MIN_LISTINGS = 3;
// Listings matched by name are less certain: three expensive ones made a quiet district look like the centre.
const MIN_MATCHED_LISTINGS = 5;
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

/** Rents of the listings inside a location: [{ rent, locations: [{ id, locationLevel, name }] }]. */
async function loadRents(location, maxPages) {
    const limits = await loadPriceLimits();
    const rents = new Map();
    for (let page = 1; page <= maxPages; page++) {
        if (page > 1) await pause(PAGE_DELAY_MS);
        const { data } = await parserHttp.get(`https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/${location}?limit=72&page=${page}`,
            { responseType: 'text', timeout: 30000 });
        const { items, pagination } = readSearch(data);
        for (const item of items) {
            // Otodom adds listings of other districts and whole developments to the results.
            const locations = item.location?.reverseGeocoding?.locations ?? [];
            const { value, currency } = item.totalPrice ?? {};
            if (locations.some(({ id }) => id === location) && item.transaction === 'RENT' && item.estate === 'FLAT' && currency === 'PLN'
                && value >= limits.min_price && value <= limits.max_price) rents.set(item.id, { rent: value, locations });
        }
        if (page >= (pagination?.totalPages ?? 1)) break;
    }
    return [...rents.values()];
}

const typicalRent = (rents, enough = MIN_LISTINGS) => rents.length >= enough ? typicalPrice(rents) : null;

function locationOf(url) {
    const location = new URL(assertPropertyUrl(url)).pathname.match(RESULTS_PATH)?.[1];
    if (!location) throw new Error('посилання не веде на пошук квартир в Otodom');
    return location;
}

/** Typical monthly rent of a district; null when there are too few listings. */
export async function scrapeRent(url, maxPages) {
    return typicalRent((await loadRents(locationOf(url), maxPages)).map(({ rent }) => rent));
}

const plain = (name) => name.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '').replace(/^osiedle /, '').trim();

/** "Gądów-Popowice Południowe" is also "Gądów" and "Popowice Południowe": both sides join neighbouring estates in their own way. */
const partsOf = (name) => name.split(/\s*[-–,]\s*/).map(plain).filter(Boolean);
const wholeName = (name) => partsOf(name).join('-');

/**
 * Otodom has its own division (boroughs, then estates), so listings are matched to our districts by name,
 * on the level where more of our districts are found. `aliases` names the estates that lie inside a district.
 */
export function rentsByDistrict(listings, districts, aliases = {}) {
    const [best] = ['district', 'residential'].map(level => {
        const found = new Map(districts.map(district => [district, []]));
        const names = districts.map(district => ({ district, whole: wholeName(district), parts: partsOf(district), aliases: (aliases[district] ?? []).map(plain) }));
        for (const { rent, locations } of listings) {
            const name = locations.find(({ locationLevel }) => locationLevel === level)?.name;
            const parts = name ? partsOf(name) : [];
            const { district } = names.find(({ whole }) => name && whole === wholeName(name))
                ?? names.find(own => parts.some(part => own.parts.includes(part)))
                ?? names.find(own => parts.some(part => own.aliases.includes(part))) ?? {};
            if (district) found.get(district).push(rent);
        }
        return { found, matched: [...found.values()].filter(rents => rents.length > 0).length };
    }).sort((a, b) => b.matched - a.matched);
    return new Map([...best.found].map(([district, rents]) => [district, typicalRent(rents, MIN_MATCHED_LISTINGS)]));
}

/** Rents of all districts from the listings of the whole city: fewer requests than a search per district. */
export async function scrapeCityRents(url, districts, aliases, maxPages) {
    return rentsByDistrict(await loadRents(locationOf(url), maxPages), districts, aliases);
}

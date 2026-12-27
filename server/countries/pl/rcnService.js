import proj4 from 'proj4';
import { parserHttp } from '../../services/parserHttp.js';
import { PARSER_CONFIG } from '../../config/parserConfig.js';
import { findCity } from './gusService.js';

// State register of property prices (RCN): real sale contracts, free since February 2026.
const PL_1992 = '+proj=tmerc +lat_0=0 +lon_0=19 +k=0.9993 +x_0=500000 +y_0=-5300000 +ellps=GRS80 +units=m +no_defs';
const ATTEMPTS = 5;
const RETRY_PAUSE_MS = 500;
const PAGE_SIZE = 1000;
const MAX_PAGES = 60;
const MIN_AREA_SQM = 10;
const SQM_PRICE = { min: 2000, max: 60000 };

const equals = (field, value) => `<fes:PropertyIsEqualTo><fes:ValueReference>${field}</fes:ValueReference><fes:Literal>${value}</fes:Literal></fes:PropertyIsEqualTo>`;
const since = (field, value) => `<fes:PropertyIsGreaterThanOrEqualTo><fes:ValueReference>${field}</fes:ValueReference><fes:Literal>${value}</fes:Literal></fes:PropertyIsGreaterThanOrEqualTo>`;
const until = (field, value) => `<fes:PropertyIsLessThanOrEqualTo><fes:ValueReference>${field}</fes:ValueReference><fes:Literal>${value}</fes:Literal></fes:PropertyIsLessThanOrEqualTo>`;

/** BDL unit 0112121 61011 → TERYT powiat 1261: the voivodeship and powiat digits of the unit id. */
const powiatTeryt = (unitId) => unitId.slice(2, 4) + unitId.slice(7, 9);

/** The register drops about every tenth connection, and a city needs dozens of pages. A dropped one is asked again, a bad answer is not. */
async function askRegister(url) {
    for (let attempt = 1; ; attempt++) {
        try {
            const { data } = await parserHttp.get(url, { timeout: 60000, responseType: 'text' });
            if (typeof data !== 'string' || !data.includes('FeatureCollection')) throw new Error('неочікувана відповідь реєстру RCN');
            return data;
        } catch (error) {
            if (error.code !== 'ECONNRESET' || attempt === ATTEMPTS) throw error;
            await new Promise(resolve => setTimeout(resolve, RETRY_PAUSE_MS * attempt));
        }
    }
}

function readFlat(xml) {
    const text = (tag) => xml.match(new RegExp(`<ms:${tag}(?: [^>]*)?>([^<]*)`))?.[1].trim() ?? '';
    const number = (tag) => Number(text(tag)) || 0;
    const [northing, easting] = (xml.match(/<gml:pos>([^<]*)/)?.[1] ?? '').trim().split(/\s+/).map(Number);
    return {
        id: text('gid'), transaction: text('TRAN_LOKALNY_ID_IIP'), kind: text('TRAN_RODZAJ_TRANS'),
        use: text('LOK_FUNKCJA'), share: text('NIER_UDZIAL'), area: number('LOK_POW_UZYT'),
        date: text('DOK_DATA') || (xml.match(/<ms:DOK_DATA[^>]*>\s*<gml:timePosition>([^<]*)/)?.[1] ?? ''), price: number('LOK_CENA_BRUTTO'), transactionPrice: number('TRAN_CENA_BRUTTO'), northing, easting
    };
}

/** Market sales of whole flats as { coord: [lon, lat], sqmPrice, date }. */
function flatSales(records) {
    const rowsPerTransaction = new Map();
    for (const { transaction } of records) rowsPerTransaction.set(transaction, (rowsPerTransaction.get(transaction) ?? 0) + 1);

    return records.flatMap(flat => {
        if (flat.kind !== 'wolnyRynek' || flat.use !== 'mieszkalna' || flat.share !== '1/1') return [];
        if (flat.area < MIN_AREA_SQM || !Number.isFinite(flat.northing) || !Number.isFinite(flat.easting)) return [];
        // The total of a contract is the price of the flat only when nothing else was sold with it.
        const price = flat.price || (rowsPerTransaction.get(flat.transaction) === 1 ? flat.transactionPrice : 0);
        const sqmPrice = price / flat.area;
        if (sqmPrice < SQM_PRICE.min || sqmPrice > SQM_PRICE.max) return [];
        return [{ coord: proj4(PL_1992, 'WGS84', [flat.easting, flat.northing]), sqmPrice, date: flat.date }];
    });
}

/** The register has mistyped future dates, so the period needs both ends. */
export async function fetchFlatSales(cityName, { from, to }, knownCity) {
    const teryt = powiatTeryt((knownCity ?? await findCity(cityName)).id);
    const filter = `<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0"><fes:And>${equals('TERYT', teryt)}${since('DOK_DATA', from)}${until('DOK_DATA', to)}</fes:And></fes:Filter>`;
    const total = Number((await askRegister(PARSER_CONFIG.API.RCN_COUNT_URL(filter))).match(/numberMatched="(\d+)"/)?.[1]);
    if (!Number.isFinite(total)) throw new Error('реєстр RCN не назвав кількість угод');
    if (total > MAX_PAGES * PAGE_SIZE) throw new Error('реєстр RCN повернув забагато записів');

    // Pages may overlap when the register changes between requests. The register counts contracts without a location
    // but leaves them out of the answer, so a page may be short or empty (Poznań) and is not a sign of the end.
    const records = new Map();
    for (let start = 0; start < total; start += PAGE_SIZE) {
        const rows = (await askRegister(PARSER_CONFIG.API.RCN_FLATS_URL(filter, PAGE_SIZE, start))).split('<ms:lokale ').slice(1).map(readFlat);
        for (const row of rows) records.set(row.id, row);
    }
    return flatSales([...records.values()]);
}

const HOUSE_PRICE = { min: 150_000, max: 4_000_000 };

/** Whole houses sold on the market as { coord, price }. A contract with two homes says nothing about the price of one. */
export function houseSales(xml) {
    const contracts = new Map();
    for (const row of xml.split('<ms:budynki ').slice(1)) {
        const text = (tag) => row.match(new RegExp(`<ms:${tag}(?: [^>]*)?>([^<]*)`))?.[1].trim() ?? '';
        const id = text('TRAN_LOKALNY_ID_IIP');
        const [northing, easting] = (row.match(/<gml:lowerCorner>([^<]*)/)?.[1] ?? '').trim().split(/\s+/).map(Number);
        if (text('BUD_RODZAJ') !== 'mieszkalny') continue;
        const house = { easting, northing, price: Number(text('NIER_CENA_BRUTTO') || text('TRAN_CENA_BRUTTO')), isMarket: text('TRAN_RODZAJ_TRANS') === 'wolnyRynek' && text('NIER_UDZIAL') === '1/1' };
        contracts.set(id, [...(contracts.get(id) ?? []), house]);
    }
    return [...contracts.values()].filter(houses => houses.length === 1).flat()
        .filter(({ easting, northing, price, isMarket }) => isMarket && Number.isFinite(easting) && Number.isFinite(northing) && price >= HOUSE_PRICE.min && price <= HOUSE_PRICE.max)
        .map(({ easting, northing, price }) => ({ coord: proj4(PL_1992, 'WGS84', [easting, northing]), price }));
}

export async function fetchHouseSales(cityName, { from, to }, knownCity) {
    const teryt = powiatTeryt((knownCity ?? await findCity(cityName)).id);
    const filter = `<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0"><fes:And>${equals('TERYT', teryt)}${equals('NIER_RODZAJ', 'nieruchomoscGruntowaZabudowana')}${since('DOK_DATA', from)}${until('DOK_DATA', to)}</fes:And></fes:Filter>`;
    let xml = '';
    for (let page = 0; page < MAX_PAGES; page++) {
        const data = await askRegister(PARSER_CONFIG.API.RCN_HOUSES_URL(filter, PAGE_SIZE, page * PAGE_SIZE));
        xml += data;
        if (data.split('<ms:budynki ').length - 1 < PAGE_SIZE) break;
    }
    return houseSales(xml);
}

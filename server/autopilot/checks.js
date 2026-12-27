const MIN_DISTRICTS_WITH_PRICE = 0.5;
const PRICE_SPREAD = 2;
const RENT_SPREAD = 2;
const MAX_DENSITY = 35_000;
const MIN_DENSITY = 20;
const POPULATED = 5_000;
// Everyday places: a district with thousands of residents and none of them means a wrong boundary or an empty map.
const EVERYDAY = ['grocery_stores_count', 'bus_stops_count', 'playgrounds_count'];

export const median = (values) => {
    const sorted = values.filter(value => value > 0).sort((a, b) => a - b);
    return sorted.length === 0 ? null : sorted[Math.floor(sorted.length / 2)];
};

/** More than `spread` times above or below the typical value. */
export const isFar = (value, typical, spread) => value != null && typical != null && (value > typical * spread || value < typical / spread);

/**
 * What an admin should look at. `hide: true` marks figures that are probably wrong, so the city stays hidden;
 * the rest only says what is missing or estimated.
 */
export function findProblems({ city, rows, coverage }) {
    const problems = [];
    const add = (code, hide, district, details) => problems.push({ code, hide, ...(district && { district }), ...(details && { details }) });

    if (!coverage.level) add('no_districts', false, null, { coverage: coverage.share });
    if (city.salary == null || city.unemployment == null) add('no_city_statistics', false);
    if (rows.length === 0) add('nothing_collected', true);

    const prices = rows.map(row => row.average_sale_price_sqm);
    if (prices.filter(Boolean).length < rows.length * MIN_DISTRICTS_WITH_PRICE) add('few_sale_prices', false);
    const typicalPrice = median(prices);
    const typicalRent = median(rows.map(row => row.average_rent_price));

    for (const row of rows) {
        const district = row.district_name;
        const areaKm2 = row.district_area_sqm / 1e6;
        const density = areaKm2 > 0 ? row.population_estimate / areaKm2 : null;
        if (!(areaKm2 > 0)) add('no_area', true, district);
        if (density > MAX_DENSITY) add('density_high', true, district, { density: Math.round(density) });
        if (density != null && density < MIN_DENSITY) add('almost_empty', false, district, { residents: row.population_estimate });
        if (row.population_estimate >= POPULATED && EVERYDAY.every(field => !row[field])) add('no_everyday_places', true, district);
        if (isFar(row.average_sale_price_sqm, typicalPrice, PRICE_SPREAD)) add('price_unusual', true, district, { price: row.average_sale_price_sqm, typical: typicalPrice });
        if (isFar(row.average_rent_price, typicalRent, RENT_SPREAD)) add('rent_unusual', true, district, { rent: row.average_rent_price, typical: typicalRent });
    }
    return problems;
}

/** The state of a collected city; only a person can make it "verified". */
export const cityState = (problems) => problems.some(({ hide }) => hide) ? 'suspicious' : 'collected';

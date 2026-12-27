/** Parts of every score: the share of residents who have it, from 0 to 1, and its weight. */
const PARTS = {
    transport: { stop: 0.3, frequency: 0.5, lines: 0.2 },
    kids: { school: 0.4, kindergarten: 0.35, playground: 0.25 },
    health: { pharmacy: 0.5, doctor: 0.5 },
    shops: { food: 0.35, supermarket: 0.35, locker: 0.15, post: 0.15 },
    green: { green: 1 },
    leisure: { cafe: 0.3, culture: 0.2, gym: 0.25, pitch: 0.25 },
    quiet: { calm: 1 },
};
const PERCENT_FACTS = {
    transport: ['stop'], kids: ['school', 'kindergarten', 'playground'], health: ['pharmacy', 'doctor'],
    shops: ['food', 'supermarket', 'locker', 'post'], green: ['green'], leisure: ['cafe', 'culture', 'gym', 'pitch'], quiet: ['quiet', 'loud'],
};

const MIN_FLAT_SALES = 5;
/** Houses differ more than flats, so a score needs more of them; fewer sales still give a price to show. */
const MIN_HOUSE_SALES = { shown: 5, scored: 10 };

const round = (value) => Math.round(value * 10) / 10;
const known = (values) => values.filter(value => value > 0);

function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;
    if (sorted.length === 0) return null;
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** 5 is the usual price of the city, 10 is a quarter cheaper, 0 a quarter dearer. */
const affordability = (price, usual) => Math.max(0, Math.min(10, 5 + (1 - price / usual) * 20));

/** Prices of districts → { score, facts }. `flats` and `houses` are the sales of two years, used where the usual price is missing. */
export function priceScores(districts) {
    const rentTypical = median(known(districts.map(({ rent }) => rent)));
    const saleTypical = median(known(districts.map(({ sale }) => sale)));
    const houseTypical = median(districts.flatMap(({ houses }) => houses));
    return districts.map(({ rent, sale, flats, houses }) => {
        const facts = {};
        const scores = [];
        if (rent > 0) {
            Object.assign(facts, { rent, rentTypical });
            scores.push(affordability(rent, rentTypical));
        }
        const fewSales = !(sale > 0) && saleTypical && flats.length >= MIN_FLAT_SALES;
        const flatPrice = sale > 0 ? sale : fewSales ? Math.round(median(flats)) : null;
        if (flatPrice) {
            Object.assign(facts, { sale: flatPrice, saleTypical, ...(fewSales && { saleCount: flats.length }) });
            scores.push(affordability(flatPrice, saleTypical));
        } else if (!(rent > 0) && houses.length >= MIN_HOUSE_SALES.shown) {
            Object.assign(facts, { house: Math.round(median(houses)), houseTypical, houseCount: houses.length });
            if (houses.length >= MIN_HOUSE_SALES.scored) scores.push(affordability(facts.house, houseTypical));
        }
        return { score: scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null, facts };
    });
}

/** null as soon as one part is unknown: a score of the rest would not be comparable. */
function scoreOf(parts, shares) {
    let sum = 0;
    for (const [part, weight] of Object.entries(parts)) {
        if (shares[part] == null) return null;
        sum += shares[part] * weight;
    }
    return sum * 10;
}

/** Shares and prices of all districts of a city → rating_details for every one. A single district gets no place. */
export function toDetails(shares, prices) {
    const scores = shares.map((share, index) => ({ ...Object.fromEntries(Object.entries(PARTS).map(([key, parts]) => [key, scoreOf(parts, share)])), price: prices[index].score }));
    return shares.map((share, index) => Object.fromEntries(Object.keys(scores[index]).map(key => {
        const score = scores[index][key];
        const others = scores.map(item => item[key]).filter(value => value !== null);
        const facts = key === 'price' ? prices[index].facts
            : Object.fromEntries((PERCENT_FACTS[key] ?? []).filter(fact => share[fact] != null).map(fact => [fact, Math.round(share[fact] * 100)]));
        if (key === 'transport' && share.weekday != null) Object.assign(facts, { weekday: round(share.weekday), ...(share.saturday != null && { saturday: round(share.saturday) }) });
        if (key === 'quiet' && share.noiseYear) facts.year = share.noiseYear;
        const hasPlace = score !== null && others.length > 1;
        return [key, { score: score === null ? null : round(score), place: hasPlace ? others.filter(value => value > score + 1e-9).length + 1 : null, of: hasPlace ? others.length : null, facts }];
    })));
}

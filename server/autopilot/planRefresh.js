import { isFar, median } from './checks.js';

export const PRICES = { average_sale_price_sqm: 'refresh_price', average_rent_price: 'refresh_rent' };
const TYPICAL_SPREAD = 2;
// Prices do not change by half in three months; such a step means that a few unusual flats or listings got in.
const MAX_STEP = 1.5;
// Fewer places than this in the whole city means a broken map, not closed shops.
const MIN_PLACES_LEFT = 0.7;

export const isCount = (field) => field.endsWith('_count');
const isSame = (a, b) => (a ?? null) === (b ?? null);
const sumCounts = (figures, fields) => fields.reduce((sum, field) => sum + (figures[field] ?? 0), 0);

/** Markers of the new map; those a person added and those of a count a person corrected stay. */
function mergePlaces(before, now, keptTypes) {
    const isKept = ([, , type, source]) => source !== 'parser' || keptTypes.has(type);
    return [...now.filter(([, , type]) => !keptTypes.has(type)), ...before.filter(isKept)];
}

/**
 * What to change in a stored city. `districts`: { id, name, figures, robot, poi_data }, where `robot` is what the robot wrote the last time;
 * a figure that differs from it was corrected by a person and stays. `rows`: newly collected figures in the same order.
 */
export function planRefresh(districts, rows) {
    const problems = [];
    const isRobots = ({ figures, robot }, field) => robot != null && isSame(figures[field], robot[field]);
    const counts = [...new Set(rows.flatMap(row => Object.keys(row).filter(isCount)))];
    const total = {
        before: districts.reduce((sum, { figures }) => sum + sumCounts(figures, counts), 0),
        now: rows.reduce((sum, row) => sum + sumCounts(row, counts), 0),
    };
    const hasPlaces = total.now >= total.before * MIN_PLACES_LEFT;
    if (!hasPlaces) problems.push({ code: 'refresh_places', hide: false, details: total });

    const typical = Object.fromEntries(Object.keys(PRICES).map(field => [field, median(rows.map(row => row[field]))]));
    const isDoubtful = (field, before, now) => isFar(now, typical[field], TYPICAL_SPREAD)
        // A stored price that was itself unusual may jump back to the normal one.
        || (isFar(now, before, MAX_STEP) && !isFar(before, typical[field], TYPICAL_SPREAD));

    // One total for the whole city: a correction in any district holds for all.
    const isTotalFree = districts.every(district => isRobots(district, 'city_population'));
    const kept = [];
    const planned = districts.map((district, index) => {
        const { id, name, figures } = district;
        const changes = {};
        const keptTypes = new Set();
        for (const [field, now] of Object.entries(rows[index])) {
            if (now == null || field === 'poi_data') continue;
            const before = figures[field] ?? null;
            const isFree = field === 'city_population' ? isTotalFree : isRobots(district, field);
            if (!isFree) {
                kept.push({ district: name, field });
                if (isCount(field)) keptTypes.add(field.replace('_count', ''));
            } else if (isSame(before, now) || (isCount(field) && !hasPlaces)) continue;
            else if (field in PRICES && isDoubtful(field, before, now)) problems.push({ code: PRICES[field], hide: false, district: name, details: { before: before ?? '—', now } });
            else changes[field] = { from: before, to: now };
        }
        const poi_data = hasPlaces && rows[index].poi_data ? mergePlaces(district.poi_data ?? [], rows[index].poi_data, keptTypes) : undefined;
        return { id, changes, ...(poi_data && { poi_data }) };
    });
    // A source that is silent for the whole city, though it had figures before, did not answer.
    const isSilent = (field) => rows.every(row => row[field] == null) && districts.some(({ figures }) => figures[field] != null);
    const isComplete = hasPlaces && !Object.keys(PRICES).some(isSilent);
    return { rows: planned.filter(({ changes, poi_data }) => poi_data || Object.keys(changes).length > 0), problems, kept, isComplete };
}

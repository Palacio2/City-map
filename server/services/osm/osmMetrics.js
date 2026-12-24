// Turns the admin-managed field configuration into OSM tag matchers.

const parseConfig = (value) => {
    try { return typeof value === 'string' ? JSON.parse(value) : (value || {}); }
    catch { return {}; }
};

const splitList = (value) => String(value).split(',').map(item => item.trim()).filter(Boolean);

function readFilters(rule, osmConfig) {
    if (osmConfig.filters?.length) return osmConfig.filters;
    if (!rule.osm_key) return [];
    const values = rule.osm_value ? splitList(rule.osm_value) : ['*'];
    return splitList(rule.osm_key).flatMap(key => values.map(value => ({ key, value })));
}

const includesAny = (text, parts) => parts.split('|').some(part => part && text.includes(part));

/**
 * `*` is any value, `~a|b` is a value containing one of the texts, `~a|b!c` the same but without `c`.
 * OSM lists several values of one tag as `a;b`.
 */
function matchesFilter(tags, { key, value }) {
    const tag = tags[key];
    if (!tag) return false;
    if (value === '*' || tag === value) return true;
    if (String(value).startsWith('~')) {
        const [wanted, unwanted = ''] = value.slice(1).toLowerCase().split('!');
        const text = tag.toLowerCase();
        return includesAny(text, wanted) && !includesAny(text, unwanted);
    }
    return tag.includes(';') && tag.split(';').some(item => item.trim() === value);
}

/** Fields without any OSM rule are left out. */
export function buildOsmMetrics(fieldsConfig) {
    return fieldsConfig.map(rule => {
        const osmConfig = parseConfig(rule.parser_config)?.osm || {};
        const filters = readFilters(rule, osmConfig);
        const excluded = osmConfig.exclude || [];
        const matchMode = osmConfig.operator === 'AND' ? 'every' : 'some';
        return {
            db: rule.field_code,
            label: rule.admin_label,
            hasOsmTags: filters.length > 0,
            // One place is often mapped as several objects, such as every device of an outdoor gym.
            mergeMeters: Number(osmConfig.merge_m) > 0 ? Number(osmConfig.merge_m) : 0,
            matches: (item) => Boolean(item.tags) && filters[matchMode](filter => matchesFilter(item.tags, filter))
                && !excluded.some(filter => matchesFilter(item.tags, filter)),
        };
    }).filter(metric => metric.hasOsmTags);
}

export const matchedMetricCodes = (metrics, item) => metrics.filter(metric => metric.matches(item)).map(metric => metric.db);

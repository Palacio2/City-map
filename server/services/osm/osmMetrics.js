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

const matchesFilter = (tags, { key, value }) => tags[key] && (value === '*' || tags[key] === value);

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
            matches: (item) => Boolean(item.tags) && filters[matchMode](filter => matchesFilter(item.tags, filter))
                && !excluded.some(filter => matchesFilter(item.tags, filter)),
        };
    }).filter(metric => metric.hasOsmTags);
}

export const matchedMetricCodes = (metrics, item) => metrics.filter(metric => metric.matches(item)).map(metric => metric.db);

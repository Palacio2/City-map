import { requireAction } from '../../shared/authorization.ts';
import { supabase } from '../utils/supabase.js';
import { authorizeResults } from './parserAuthorization.js';

// Identity, base-record and presentation columns are never written as metrics.
const NON_METRIC_FIELDS = new Set(['id', 'name', 'city_id', 'is_available', 'created_at', 'updated_at',
    'district_name', 'last_updated', 'district_filter_data', 'district_id']);

function metricValue(value) {
    const numeric = typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value)) ? Number(value) : value;
    if (typeof numeric === 'number' && !Number.isFinite(numeric)) throw Object.assign(new Error('Invalid numeric value'), { status: 400 });
    return numeric;
}

function toBundleRow({ geojson, poi_data, ...rest }, now) {
    const district_id = rest.district_id || rest.id;
    const metrics = { district_id, last_updated: now, data_updated_at: now };
    for (const [key, value] of Object.entries(rest)) {
        if (value != null && !NON_METRIC_FIELDS.has(key)) metrics[key] = metricValue(value);
    }
    if (geojson === undefined && poi_data === undefined) return { district_id, metrics };
    return { district_id, metrics, geo: { district_id, ...(geojson !== undefined && { geojson }), ...(poi_data !== undefined && { poi_data }) } };
}

export async function saveDistrictResults({ access, userId }, rows) {
    requireAction(access, 'manual.save');
    await authorizeResults(supabase, access, rows);
    const now = new Date().toISOString();
    const bundle = rows.map(row => toBundleRow(row, now));
    if (bundle.some(row => row.geo)) requireAction(access, 'manual.gis', 'parser.run_offline');
    const { error } = await supabase.rpc('save_district_bundle', { p_actor: userId, p_rows: bundle });
    if (error) throw error;
}

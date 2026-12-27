import { collectFigures } from './collectCity.js';
import { isCount, planRefresh, PRICES } from './planRefresh.js';

const firstOf = (value) => Array.isArray(value) ? value[0] : value;

async function loadStored(db, cityId) {
    const { data, error } = await db.from('districts')
        .select('id,name,district_geo_data(geojson,poi_data),district_filter_data(*),district_robot_figures(figures)').eq('city_id', cityId).order('name');
    if (error) throw error;
    return data.map(({ id, name, district_geo_data: geo, district_filter_data: figures, district_robot_figures: robot }) => ({
        id, name, geojson: firstOf(geo)?.geojson, poi_data: firstOf(geo)?.poi_data ?? [], figures: firstOf(figures) ?? {}, robot: firstOf(robot)?.figures ?? null,
    }));
}

/** Residents and official figures that GUS publishes; the shares by homes are not counted again. */
function gusFigures(city, name, isWhole) {
    const official = isWhole ? city.population : city.districts.find(district => district.name === name)?.population;
    return { city_population: city.population, average_salary: city.salary, unemployment_rate: city.unemployment, registered_population: official };
}

/** Collects the changing figures of a stored city within its stored boundaries. Stores nothing. */
export async function refreshCity({ db, cityId, city, fields, pbfFileName, sources }, logger) {
    const districts = await loadStored(db, cityId);
    if (districts.length === 0 || districts.some(({ geojson }) => !geojson)) throw new Error('у районів міста немає меж');
    const isWhole = districts.length === 1 && districts[0].name === city.name;
    const collected = await collectFigures({ city, districts, isWhole, fields, pbfFileName, sources }, logger);
    const refreshed = new Set(fields.map(field => field.field_code).filter(field => isCount(field) || field in PRICES));
    const rows = districts.map(({ name }, index) => ({
        ...Object.fromEntries(Object.entries(collected[index]).filter(([field]) => refreshed.has(field))),
        poi_data: collected[index].poi_data,
        ...gusFigures(city, name, isWhole),
    }));
    return { districts, ...planRefresh(districts, rows) };
}

/**
 * Draws the outline of every city from the borders of its districts for the cards of popular cities.
 * Only reads the database. Run it again after new cities appear; a city without an outline gets its first letter.
 *
 * Usage: node scripts/build-city-shapes.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import * as turf from '@turf/turf';
import dotenv from 'dotenv';
import { resolveSupabaseKey } from '../shared/supabaseKeys.ts';

dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../server/.env', import.meta.url)) });

const OUTPUT = fileURLToPath(new URL('../src/features/locationSelect/data/cityShapes.ts', import.meta.url));
/** The outline is drawn in a square of this size. */
const SIZE = 48;
/** Parts of the city smaller than this share of the biggest one are not visible on the card. */
const MIN_PART = 0.04;

const url = process.env.VITE_SUPABASE_URL;
const key = resolveSupabaseKey(name => process.env[name], 'secret');
if (!url || !key) throw new Error('VITE_SUPABASE_URL and the Supabase secret key are required in .env or server/.env');
const db = createClient(url, key);

const read = async query => {
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

const polygonsOf = value => {
  const parsed = typeof value === 'string' ? JSON.parse(value) : value;
  const geometry = parsed?.type === 'Feature' ? parsed.geometry : parsed;
  if (geometry?.type === 'Polygon') return [geometry.coordinates];
  return geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
};

function outline(districts) {
  // Borders of neighbours differ in the last digits, and the union fails on such points.
  const parts = districts.flatMap(polygonsOf).map(coordinates => turf.truncate(turf.polygon([coordinates[0]]), { precision: 5 }));
  if (parts.length === 0) return null;
  const whole = parts.length === 1 ? parts[0] : turf.union(turf.featureCollection(parts));
  const rings = polygonsOf(whole).map(coordinates => coordinates[0]);
  const areas = rings.map(ring => turf.area(turf.polygon([ring])));
  const visible = rings.filter((_, index) => areas[index] >= Math.max(...areas) * MIN_PART);

  // Degrees of longitude are shorter than degrees of latitude this far north.
  const [west, south, east, north] = turf.bbox(turf.multiPolygon(visible.map(ring => [ring])));
  const squeeze = Math.cos((south + north) / 2 * Math.PI / 180);
  const scale = SIZE / Math.max((east - west) * squeeze, north - south);
  const left = (SIZE - (east - west) * squeeze * scale) / 2;
  const top = (SIZE - (north - south) * scale) / 2;

  return visible.map(ring => {
    const flat = ring.map(([lon, lat]) => [left + (lon - west) * squeeze * scale, top + (north - lat) * scale]);
    const simple = turf.simplify(turf.polygon([flat]), { tolerance: 0.8, highQuality: true }).geometry.coordinates[0];
    return `M${simple.slice(0, -1).map(point => point.map(value => +value.toFixed(1)).join(' ')).join('L')}Z`;
  }).join('');
}

const cities = await read(db.from('cities').select('id, name').order('name'));
const shapes = {};
for (const city of cities) {
  const districts = await read(db.from('districts').select('id').eq('city_id', city.id));
  if (districts.length === 0) continue;
  const rows = await read(db.from('district_geo_data').select('geojson').in('district_id', districts.map(district => district.id)));
  const shape = outline(rows.map(row => row.geojson));
  if (shape) shapes[city.name] = shape;
}

writeFileSync(OUTPUT, `/** Outlines of cities in a ${SIZE}×${SIZE} square. Written by scripts/build-city-shapes.mjs, do not edit by hand. */
export const CITY_SHAPES: Readonly<Record<string, string>> = ${JSON.stringify(shapes, null, 2).replaceAll("'", "\\'").replace(/"([^"\n]*)"(,?)$/gm, "'$1'$2").replace(/^ {2}"([^"]*)":/gm, "  '$1':")};
`);
console.log(`${Object.keys(shapes).length} of ${cities.length} cities have an outline.`);

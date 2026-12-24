import type { Polygon, Position } from 'geojson';

const WORLD: Position[] = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const outerRings = (geojson: unknown): Position[][] => {
  if (!isObject(geojson)) return [];
  if (Array.isArray(geojson.features)) return geojson.features.flatMap(outerRings);
  if (Array.isArray(geojson.geometries)) return geojson.geometries.flatMap(outerRings);
  if (geojson.type === 'Feature') return outerRings(geojson.geometry);
  if (!Array.isArray(geojson.coordinates)) return [];
  if (geojson.type === 'Polygon') return geojson.coordinates.slice(0, 1);
  if (geojson.type === 'MultiPolygon') return geojson.coordinates.flatMap((polygon: Position[][]) => polygon.slice(0, 1));
  return [];
};

/** Everything except the district, to tone the rest of the map down. */
export const getOutside = (geojson: unknown): Polygon | null => {
  const holes = outerRings(geojson);
  return holes.length ? { type: 'Polygon', coordinates: [WORLD, ...holes] } : null;
};

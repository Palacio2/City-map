import { union, type Geom } from 'npm:polyclip-ts@0.16.8';

type Point = [number, number];

/** The outline is drawn in a square of this size; LocationCard on the site uses the same one. */
const SIZE = 48;
/** Points are kept to a tenth of a unit: neighbours then share their borders exactly, and the union is quick. */
const GRID = 10;
/** Parts of the city smaller than this share of the biggest one are not visible on the card. */
const MIN_PART = 0.04;
/** Corners that stand out less than this are left out. */
const TOLERANCE = 0.8;

/** Outer borders of a district; anything that is not an area has none. */
function outerRings(value: unknown): Point[][] {
  let parsed = value;
  if (typeof parsed === 'string') { try { parsed = JSON.parse(parsed); } catch { return []; } }
  const feature = parsed as { type?: string; geometry?: unknown } | null;
  const geometry = (feature?.type === 'Feature' ? feature.geometry : feature) as { type?: string; coordinates?: unknown } | null;
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
  return (polygons as Point[][][]).map(polygon => polygon[0]).filter(ring => ring?.length >= 4);
}

const areaOf = (ring: Point[]) => Math.abs(ring.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = ring[(index + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0)) / 2;

function distance([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const [dx, dy] = [bx - ax, by - ay];
  const length = dx * dx + dy * dy;
  const along = length ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
  return Math.hypot(x - ax - along * dx, y - ay - along * dy);
}

/** Douglas–Peucker: the corners that matter between the first and the last point. */
function simplify(points: Point[]): Point[] {
  const [first, last] = [points[0], points[points.length - 1]];
  let [farthest, index] = [TOLERANCE, 0];
  points.forEach((point, i) => {
    const away = distance(point, first, last);
    if (away > farthest) [farthest, index] = [away, i];
  });
  return index ? [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))] : [first, last];
}

/** The shape of a city as an SVG path, or null when its districts have no borders. */
export function cityOutline(borders: unknown[]): string | null {
  const rings = borders.flatMap(outerRings);
  if (rings.length === 0) return null;

  // Degrees of longitude are shorter than degrees of latitude this far north.
  let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [lon, lat] of rings.flat()) {
    [west, east] = [Math.min(west, lon), Math.max(east, lon)];
    [south, north] = [Math.min(south, lat), Math.max(north, lat)];
  }
  const squeeze = Math.cos((south + north) / 2 * Math.PI / 180);
  const width = (east - west) * squeeze;
  const scale = SIZE / Math.max(width, north - south);
  if (!Number.isFinite(scale)) return null;
  const left = (SIZE - width * scale) / 2;
  const top = (SIZE - (north - south) * scale) / 2;
  const snap = (value: number) => Math.round(value * GRID) / GRID;

  const drawn = rings.map(ring => ring
    .map(([lon, lat]): Point => [snap(left + (lon - west) * squeeze * scale), snap(top + (north - lat) * scale)])
    .filter(([x, y], index, all) => index === 0 || x !== all[index - 1][0] || y !== all[index - 1][1]))
    .filter(ring => ring.length >= 4 && areaOf(ring) > 0);
  if (drawn.length === 0) return null;

  const parts = union(drawn.map(ring => [ring]) as unknown as Geom).map(polygon => polygon[0] as Point[]);
  const biggest = Math.max(...parts.map(areaOf));
  const path = parts.filter(ring => areaOf(ring) >= biggest * MIN_PART).map(ring => {
    // The ring starts and ends in one point, so it is simplified in two halves.
    const middle = Math.floor(ring.length / 2);
    const corners = [...simplify(ring.slice(0, middle + 1)).slice(0, -1), ...simplify(ring.slice(middle)).slice(0, -1)];
    return corners.length < 3 ? '' : `M${corners.map(point => point.join(' ')).join('L')}Z`;
  }).join('');
  return path || null;
}

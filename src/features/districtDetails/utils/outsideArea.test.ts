import { expect, it } from 'vitest';
import { getOutside } from './outsideArea';

const ring = (start: number) => [[start, 0], [start + 1, 0], [start + 1, 1], [start, 0]];

it('cuts every part of the district out of the toned down area', () => {
  const polygon = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring(1), ring(9)] } };
  expect(getOutside(polygon)?.coordinates.slice(1)).toEqual([ring(1)]);
  const parts = { type: 'FeatureCollection', features: [polygon, { type: 'MultiPolygon', coordinates: [[ring(3)], [ring(5)]] }] };
  expect(getOutside(parts)?.coordinates.slice(1)).toEqual([ring(1), ring(3), ring(5)]);
});

it('leaves the map as it is without a border', () => {
  for (const value of [null, undefined, 'x', { type: 'Point', coordinates: [1, 2] }]) expect(getOutside(value)).toBeNull();
});

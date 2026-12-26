import { cityOutline } from '../functions/_shared/cityOutline.ts';

const check = (name: string, isTrue: boolean) => { if (!isTrue) throw new Error(name); };
const square = (west: number, south: number, size = 0.1) => ({ type: 'Polygon', coordinates: [[
  [west, south], [west + size, south], [west + size, south + size], [west, south + size], [west, south],
]] });
const corners = (path: string | null) => [...(path ?? '').matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

Deno.test('neighbouring districts become one shape inside the 48 by 48 square', () => {
  const path = cityOutline([square(19, 52), { type: 'Feature', properties: {}, geometry: square(19.1, 52) }, JSON.stringify(square(19, 52.1))]);
  check('one part', path?.match(/M/g)?.length === 1);
  check('an L of six corners', corners(path).length >= 6 && corners(path).length <= 8);
  check('fits', corners(path).every(([x, y]) => x >= 0 && x <= 48 && y >= 0 && y <= 48));
  check('fills the height', Math.max(...corners(path).map(([, y]) => y)) === 48);
});

Deno.test('a distant part stays, a speck goes', () => {
  check('two parts', cityOutline([square(19, 52), square(19.2, 52)])?.match(/M/g)?.length === 2);
  check('one part', cityOutline([square(19, 52), square(19.2, 52, 0.005)])?.match(/M/g)?.length === 1);
});

Deno.test('districts without borders have no shape', () => {
  for (const borders of [[], [null, 'broken', { type: 'Point', coordinates: [19, 52] }]]) check('null', cityOutline(borders) === null);
});

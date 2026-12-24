import { expect, it } from 'vitest';
import { getMapTileSource } from './mapTiles';

it('uses OpenStreetMap when no CARTO key is configured', () => {
  const light = getMapTileSource('voyager', '');
  expect(light.url).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
  expect(light.attribution).toContain('openstreetmap.org/copyright');
  expect(light.className).toBeUndefined();
  expect(getMapTileSource('light_all').className).toBe('map-tiles-muted');
  expect(getMapTileSource('dark_all').className).toBe('map-tiles-dark');
});

it('sends the CARTO key and credits both sources', () => {
  const { url, attribution } = getMapTileSource('dark_nolabels', 'a b');
  expect(url).toContain('/dark_nolabels/{z}/{x}/{y}{r}.png?key=a%20b');
  expect(attribution).toContain('OpenStreetMap');
  expect(attribution).toContain('CARTO');
});

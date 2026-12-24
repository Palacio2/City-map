export type MapTileStyle = 'light_all' | 'voyager' | 'voyager_nolabels' | 'dark_all' | 'dark_nolabels';

export interface MapTileSource {
  readonly url: string;
  readonly attribution: string;
  readonly className?: string;
}

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>';

/** CARTO only serves real tiles with a (free, public) key, so without one the maps use OpenStreetMap. */
export const getMapTileSource = (style: MapTileStyle, cartoKey?: string): MapTileSource => {
  if (cartoKey) {
    return {
      url: `https://{s}.basemaps.cartocdn.com/rastertiles/${style}/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`,
      attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>`,
    };
  }
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: OSM_ATTRIBUTION,
    className: style.startsWith('dark') ? 'map-tiles-dark' : style === 'light_all' ? 'map-tiles-muted' : undefined,
  };
};

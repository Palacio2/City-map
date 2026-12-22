import { TileLayer } from 'react-leaflet';
import { getMapTileSource, type MapTileStyle } from '@/shared/config/mapTiles';

export const BaseTileLayer = ({ variant }: { readonly variant: MapTileStyle }) => {
  const { url, attribution, className } = getMapTileSource(variant, import.meta.env.VITE_CARTO_BASEMAPS_KEY);
  // Leaflet reads the class name only when the layer is created.
  return <TileLayer key={className ?? 'default'} url={url} attribution={attribution} className={className} maxZoom={19} />;
};

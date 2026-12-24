import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import type { ProcessedGeoData } from '../types/geo';

/** Fits the map to the district border, or to its POIs when there is no border. */
export const MapUpdater = ({ geoData }: { readonly geoData: ProcessedGeoData | null }) => {
  const map = useMap();

  useEffect(() => {
    if (!geoData) return;
    let bounds: L.LatLngBounds | null = null;
    if (geoData.geojson) {
      bounds = L.geoJSON(geoData.geojson as GeoJsonObject).getBounds();
    } else if (geoData.poi_data.length > 0) {
      bounds = L.latLngBounds(geoData.poi_data.map(p => p.coord));
    }
    if (!bounds?.isValid()) return;
    const target = bounds;
    const timer = setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(target, { padding: [30, 30], maxZoom: 16 });
    }, 250);
    return () => clearTimeout(timer);
  }, [geoData, map]);

  return null;
};

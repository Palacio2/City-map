import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import type { MapFitBoundsProps } from '../types/geo.types';

// Stable reference: an inline default would refit the map on every render.
const DEFAULT_PADDING: [number, number] = [30, 30];

export function MapFitBounds({
    mapData,
    geojson,
    padding = DEFAULT_PADDING,
    maxZoom = 16,
    duration = 1,
    pois
}: MapFitBoundsProps): null {
    const map = useMap();
    const shownMapData = mapData?.length ? mapData : null;
    const shownGeojson = shownMapData ? null : geojson;
    // Points matter only without polygons: editing them must not move the map otherwise.
    const shownPois = shownMapData || shownGeojson || !pois?.length ? null : pois;

    useEffect(() => {
        const fit = (bounds: L.LatLngBounds) => {
            if (!bounds.isValid()) return;
            map.fitBounds(bounds, {
                padding: padding as L.FitBoundsOptions['padding'],
                maxZoom,
                animate: true,
                duration
            });
        };

        try {
            if (shownMapData) {
                fit(L.geoJSON(shownMapData.map(d => (d.geojson || d) as unknown as GeoJSON.GeoJsonObject)).getBounds());
            } else if (shownGeojson) {
                fit(L.geoJSON(shownGeojson as unknown as GeoJSON.GeoJsonObject).getBounds());
            } else if (shownPois) {
                fit(L.latLngBounds(shownPois.map((p): [number, number] => {
                    if (Array.isArray(p)) return [p[0], p[1]];
                    const point = p as { lat: number; lng: number };
                    return [point.lat, point.lng];
                })));
            }
        } catch (e) {
            console.warn("MapFitBounds error:", e);
        }
    }, [shownMapData, shownGeojson, shownPois, map, padding, maxZoom, duration]);

    return null;
}

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import { useTranslation } from 'react-i18next';
import type { MapMarkersProps } from '../types/geo';
import { createClusterIcon, createPoiIcon } from '../utils/markerIcons';
import { getPoiEmoji, getPoiLabel } from '../utils/poiDisplay';

export const MapMarkers = ({ pois, config }: MapMarkersProps) => {
  const map = useMap();
  const { t } = useTranslation('db');

  useEffect(() => {
    if (!pois || pois.length === 0) return;

    const clusterGroup = L.markerClusterGroup({
      chunkedLoading: true,
      iconCreateFunction: createClusterIcon,
      maxClusterRadius: 80, // Increased radius to group more markers and reduce DOM nodes
      showCoverageOnHover: false,
      disableClusteringAtZoom: 18, // Don't disable clustering too early
      spiderfyOnMaxZoom: true
    });

    const displayByType = new Map([...new Set(pois.map(poi => poi.type))].map(type => {
      const { keys, defaultValue } = getPoiLabel(type);
      return [type, { emoji: getPoiEmoji(type, config), label: t(keys, { defaultValue }) }];
    }));

    const leafletMarkers = pois.map(poi => {
      const { emoji, label } = displayByType.get(poi.type)!;
      const marker = L.marker(poi.coord, { icon: createPoiIcon(emoji) });
      const tooltip = document.createElement('strong');
      tooltip.textContent = label;
      marker.bindTooltip(tooltip, {
        direction: 'top',
        className: 'font-body font-semibold capitalize border-none shadow-md rounded-md px-3 py-1.5 bg-surface text-textMain'
      });
      return marker;
    });

    clusterGroup.addLayers(leafletMarkers);
    map.addLayer(clusterGroup);

    return () => {
      clusterGroup.clearLayers();
      map.removeLayer(clusterGroup);
    };
  }, [pois, map, t, config]);

  return null;
};

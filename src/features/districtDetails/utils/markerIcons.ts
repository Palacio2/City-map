import L from 'leaflet';
import 'leaflet.markercluster';

export const createClusterIcon = (cluster: L.MarkerCluster): L.DivIcon => L.divIcon({
  html: `<div class="bg-accent text-onAccent rounded-full w-10 h-10 flex items-center justify-center font-bold font-sans border-2 border-white shadow-[0_4px_6px_rgba(0,0,0,0.3)]">
            ${cluster.getChildCount()}
          </div>`,
  className: 'custom-marker-cluster bg-transparent border-none',
  iconSize: L.point(40, 40, true),
});

/** The emoji comes from editable configuration, so it is inserted as text, never as HTML. */
export const createPoiIcon = (emoji: string): L.DivIcon => {
  const content = document.createElement('div');
  content.className = 'flex items-center justify-center w-8 h-8 bg-white border-2 border-slate-300 rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.2)] text-[16px]';
  content.textContent = emoji;
  return L.divIcon({
    html: content,
    className: 'custom-poi-icon bg-transparent border-none',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    tooltipAnchor: [0, -16]
  });
};

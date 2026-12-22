import L from 'leaflet';
import { escapeHtml } from '@/features/admin/core/utils/escapeHtml';

export const createCityIcon = (name: string, isActive: boolean) => {
  return L.divIcon({
    className: 'custom-city-marker',
    html: `
      <div class="relative flex items-center justify-center pointer-events-none transform -translate-x-1/2 -translate-y-1/2">
        ${isActive ? `
        <span class="absolute inline-flex h-12 w-12 rounded-full bg-[#c25e26]/15 animate-ping" style="animation-duration: 3s;"></span>
        <span class="absolute inline-flex h-8 w-8 rounded-full bg-[#c25e26]/30 animate-ping" style="animation-duration: 2s; animation-delay: 0.5s;"></span>
        ` : ''}
        <span class="relative flex h-3.5 w-3.5">
          ${isActive ? '<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c25e26] opacity-75"></span>' : ''}
          <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#c25e26] border-2 border-white shadow-md"></span>
        </span>
        <span class="absolute left-5 bg-[#2a2421]/90 dark:bg-black/80 backdrop-blur-xs text-[#faf7f2] text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md shadow-md border border-[#e8e0d5]/30 whitespace-nowrap uppercase">
          ${escapeHtml(name)}
        </span>
      </div>
    `,
    iconSize: [0, 0]
  });
};

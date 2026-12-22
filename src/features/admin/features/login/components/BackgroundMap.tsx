import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { FaCompass, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useIsDarkMode } from '@/features/admin/core/hooks/useIsDarkMode';
import { useMapCities } from '@/features/admin/features/map/hooks/useMapCities';
import { createCityIcon } from '../utils/cityIcon';
import AnimatedFlyController from './AnimatedFlyController';

export default function BackgroundMap() {
  const { cities, loading } = useMapCities();
  const [cityIndex, setCityIndex] = useState(0);
  const isDarkMode = useIsDarkMode();

  const handlePrevCity = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cities.length === 0) return;
    setCityIndex((prev) => (prev - 1 + cities.length) % cities.length);
  };

  const handleNextCity = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cities.length === 0) return;
    setCityIndex((prev) => (prev + 1) % cities.length);
  };

  const tileUrl = isDarkMode
    ? "https://{s}.basemaps.cartocdn.com/rastertiles/dark_nolabels/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png";

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-auto z-0">
      <div className="w-full h-full opacity-90 transition-opacity duration-500">
        {!loading && cities.length > 0 && (
          <MapContainer
            center={cities[0].coords}
            zoom={cities[0].zoom || 14}
            scrollWheelZoom={false}
            dragging={false}
            zoomControl={false}
            attributionControl={false}
            doubleClickZoom={false}
            className="w-full h-full"
          >
            <TileLayer url={tileUrl} maxZoom={19} />
            {cities.map((city, index) => (
              <Marker
                key={city.name}
                position={city.coords}
                icon={createCityIcon(city.name, index === cityIndex)}
              />
            ))}
            <AnimatedFlyController
              targetCityIndex={cityIndex}
              onCityChange={setCityIndex}
              cities={cities}
            />
          </MapContainer>
        )}
      </div>

      <div className="absolute top-4 right-4 z-20 pointer-events-auto">
        <div className="flex items-center gap-2 bg-[#faf7f2]/90 dark:bg-[#1a1614]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#e8e0d5] dark:border-[#38312c] shadow-lg">
          <FaCompass className="text-[#c25e26] text-xs animate-spin" style={{ animationDuration: '8s' }} />
          <div className="flex flex-col min-w-[70px]">
            <span className="text-[9px] uppercase font-bold text-[#8c827a] tracking-wider leading-none">Exploring</span>
            <span className="text-xs font-serif font-bold text-[#2a2421] dark:text-[#f4efe6] leading-tight">
              {cities.length > 0 ? cities[cityIndex]?.name : '...'}
            </span>
          </div>
          <div className="flex items-center gap-1 border-l border-[#e8e0d5] dark:border-[#38312c] pl-2 ml-1">
            <button
              type="button"
              onClick={handlePrevCity}
              className="p-1 rounded-sm text-[#8c827a] hover:text-[#c25e26] hover:bg-[#ebdcd0] dark:hover:bg-[#2b2520] transition-colors cursor-pointer"
            >
              <FaChevronLeft className="text-[9px]" />
            </button>
            <button
              type="button"
              onClick={handleNextCity}
              className="p-1 rounded-sm text-[#8c827a] hover:text-[#c25e26] hover:bg-[#ebdcd0] dark:hover:bg-[#2b2520] transition-colors cursor-pointer"
            >
              <FaChevronRight className="text-[9px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#faf7f2]/10 dark:via-black/10 to-[#2a2421]/15 dark:to-black/30 pointer-events-none" />
    </div>
  );
}

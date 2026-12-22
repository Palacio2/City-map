import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import type { MapCity } from '@/features/admin/features/map/hooks/useMapCities';

export default function AnimatedFlyController({
  targetCityIndex,
  onCityChange,
  cities
}: {
  targetCityIndex: number;
  onCityChange: (index: number) => void;
  cities: MapCity[];
}) {
  const map = useMap();
  
  useEffect(() => {
    const target = cities[targetCityIndex];
    if (target) {
      map.flyTo(target.coords, target.zoom || 14, {
        duration: 4,
        easeLinearity: 0.2
      });
    }
  }, [targetCityIndex, map, cities]);

  useEffect(() => {
    if (cities.length === 0) return;
    const interval = setInterval(() => onCityChange((targetCityIndex + 1) % cities.length), 20000);
    return () => clearInterval(interval);
  }, [targetCityIndex, onCityChange, cities]);

  return null;
}

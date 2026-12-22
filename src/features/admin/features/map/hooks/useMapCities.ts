import { useState, useEffect } from 'react';
import { mapCitiesApi } from '../api/mapCitiesApi';
import { readCityCoordsCache, writeCityCoordsCache } from '../utils/cityCoordsCache';
import type { MapCity } from '../types';

export type { MapCity };

const CITY_ZOOM = 14;
// Nominatim allows at most one request per second.
const GEOCODING_DELAY_MS = 1000;

export function useMapCities() {
    const [cities, setCities] = useState<MapCity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function fetchCities() {
            try {
                const names = await mapCitiesApi.getAvailableCityNames();
                const cache = readCityCoordsCache();
                const finalCities: MapCity[] = [];

                for (const name of names) {
                    if (signal.aborted) return;
                    if (cache[name]) {
                        finalCities.push({ name, coords: cache[name], zoom: CITY_ZOOM });
                        continue;
                    }
                    try {
                        const coords = await mapCitiesApi.geocodeCity(name, signal);
                        if (coords) {
                            cache[name] = coords;
                            writeCityCoordsCache(cache);
                            finalCities.push({ name, coords, zoom: CITY_ZOOM });
                        }
                        await new Promise(resolve => setTimeout(resolve, GEOCODING_DELAY_MS));
                    } catch {
                        // Ignore geocoding errors, just skip the city
                    }
                }

                if (!signal.aborted && finalCities.length > 0) setCities(finalCities);
            } catch {
                // The map is decorative: without cities it is simply not shown.
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }

        fetchCities();
        return () => controller.abort();
    }, []);

    return { cities, loading };
}

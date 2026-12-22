const CACHE_KEY = 'city_coords_cache';

export type CityCoordsCache = Record<string, [number, number]>;

export const readCityCoordsCache = (): CityCoordsCache => {
    try {
        return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {};
    } catch {
        // A damaged cache only costs new geocoding requests.
        return {};
    }
};

export const writeCityCoordsCache = (cache: CityCoordsCache) => {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
};

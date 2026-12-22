import { STORAGE_KEYS } from '@/shared/config/constants';


export type CityCoordsCache = Record<string, [number, number]>;

export const readCityCoordsCache = (): CityCoordsCache => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_CITY_COORDS) || '{}') || {};
    } catch {
        // A damaged cache only costs new geocoding requests.
        return {};
    }
};

export const writeCityCoordsCache = (cache: CityCoordsCache) => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_CITY_COORDS, JSON.stringify(cache));
};

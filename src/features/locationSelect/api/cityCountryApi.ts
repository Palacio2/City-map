import { z } from 'zod/mini';
import { callEdge } from '@/shared/api/edgeClient';
import type { Country, City, PopularCityItem } from '../types';

const EDGE_FUNCTION_NAME = 'cityCountrySelect';

const LocationsSchema = z.array(z.object({ name: z.string(), is_available: z.optional(z.boolean()) }));
const readLocations = async (path: string) =>
  LocationsSchema.parse(await callEdge(`${EDGE_FUNCTION_NAME}/${path}`, { method: 'GET' }));

export const fetchCountries = async (): Promise<Country[]> => {
  return (await readLocations('countries')).map(item => ({
    value: item.name,
    label: item.name,
    is_available: item.is_available,
  }));
};

export const fetchCitiesByCountry = async (country: string): Promise<City[]> => {
  if (!country) return [];

  return (await readLocations(`cities/${encodeURIComponent(country)}`)).map(item => ({
    value: item.name,
    name: item.name,
    is_available: item.is_available,
  }));
};

export const fetchPopularCities = async (country?: string): Promise<PopularCityItem[]> => {
  const endpoint = country
    ? `${EDGE_FUNCTION_NAME}/popular-cities/${encodeURIComponent(country)}`
    : `${EDGE_FUNCTION_NAME}/popular-cities`;

  const cities = z.array(z.record(z.string(), z.unknown())).parse(await callEdge(endpoint, { method: 'GET' }));
  return cities.map(item => ({
    id: String(item.id || `${item.country}_${item.city}`),
    city: String(item.city),
    country: String(item.country),
    is_available: item.is_available as boolean | undefined,
    districtsCount: item.districtsCount as number | undefined,
    visits: item.visits as number | undefined,
    outline: typeof item.outline === 'string' ? item.outline : undefined,
  }));
};

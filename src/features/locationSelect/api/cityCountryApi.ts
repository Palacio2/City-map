import { supabase } from '@/shared/api/supabaseClient';
import type { Country, City, PopularCityItem } from '../types';

const EDGE_FUNCTION_NAME = 'cityCountrySelect';

interface RawLocationItem {
  name: string;
  is_available?: boolean;
}

export const fetchCountries = async (): Promise<Country[]> => {
  const { data, error } = await supabase.functions.invoke(`${EDGE_FUNCTION_NAME}/countries`, {
    method: 'GET',
  });

  if (error) throw new Error(error.message);

  return (data || []).map((item: RawLocationItem) => ({
    value: item.name,
    label: item.name,
    is_available: item.is_available,
  }));
};

export const fetchCitiesByCountry = async (country: string): Promise<City[]> => {
  if (!country) return [];

  const encodedName = encodeURIComponent(country);
  
  const { data, error } = await supabase.functions.invoke(`${EDGE_FUNCTION_NAME}/cities/${encodedName}`, {
    method: 'GET',
  });

  if (error) throw new Error(error.message);

  return (data || []).map((item: RawLocationItem) => ({
    value: item.name,
    name: item.name,
    is_available: item.is_available,
  }));
};

export const fetchPopularCities = async (country?: string): Promise<PopularCityItem[]> => {
  const endpoint = country
    ? `${EDGE_FUNCTION_NAME}/popular-cities/${encodeURIComponent(country)}`
    : `${EDGE_FUNCTION_NAME}/popular-cities`;

  const { data, error } = await supabase.functions.invoke(endpoint, {
    method: 'GET',
  });

  if (error) throw new Error(error.message);

  return (data || []).map((item: Record<string, unknown>) => ({
    id: String(item.id || `${item.country}_${item.city}`),
    city: String(item.city),
    country: String(item.country),
    is_available: item.is_available as boolean | undefined,
    districtsCount: item.districtsCount as number | undefined,
    visits: item.visits as number | undefined,
  }));
};

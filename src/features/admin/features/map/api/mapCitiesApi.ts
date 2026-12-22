import { supabase } from '@/shared/api/supabaseClient';

export const mapCitiesApi = {
    getAvailableCityNames: async (): Promise<string[]> => {
        const { data, error } = await supabase
            .from('cities')
            .select('name')
            .eq('is_available', true);
        if (error) throw error;
        return (data || []).map(city => city.name);
    },

    geocodeCity: async (name: string, signal?: AbortSignal): Promise<[number, number] | null> => {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(name)}&format=json&limit=1`, { signal });
        const results = await response.json();
        if (!results || results.length === 0) return null;
        return [parseFloat(results[0].lat), parseFloat(results[0].lon)];
    }
};

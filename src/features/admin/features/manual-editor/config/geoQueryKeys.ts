// Namespaced on purpose: the public pickers cache differently shaped data
// under ['countries'] and ['cities', country] in the same QueryClient.
export const geoQueryKeys = {
    countries: ['admin', 'countries'],
    cities: (countryId?: string) => countryId ? ['admin', 'cities', countryId] : ['admin', 'cities'],
    districts: (cityId?: string) => cityId ? ['admin', 'districts', cityId] : ['admin', 'districts']
};

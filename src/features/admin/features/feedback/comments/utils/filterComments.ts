import type { AdminComment } from '../types';

interface CommentsFilter {
    /** Cities the admin may moderate; null means all of them. */
    allowedCityIds: string[] | null;
    selectedCity: string;
    selectedDistrict: string;
}

export const filterComments = (comments: AdminComment[], { allowedCityIds, selectedCity, selectedDistrict }: CommentsFilter) =>
    comments.filter(comment => {
        const cityId = comment.districts?.city_id;
        if (allowedCityIds && !(cityId && allowedCityIds.includes(cityId))) return false;
        if (selectedDistrict) return comment.district_id === selectedDistrict;
        return !selectedCity || cityId === selectedCity;
    });

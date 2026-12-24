import type { AdminComment, CommentAuthors } from '../types';

interface CommentsFilter {
    /** Cities the admin may moderate; null means all of them. */
    allowedCityIds: string[] | null;
    selectedCity: string;
    selectedDistrict: string;
    search?: string;
    authors?: CommentAuthors;
}

export const filterComments = (comments: AdminComment[], { allowedCityIds, selectedCity, selectedDistrict, search = '', authors = {} }: CommentsFilter) => {
    const term = search.trim().toLowerCase();
    return comments.filter(comment => {
        if (term && ![comment.content, authors[comment.user_id]?.email].some(text => text?.toLowerCase().includes(term))) return false;
        const cityId = comment.districts?.city_id;
        if (allowedCityIds && !(cityId && allowedCityIds.includes(cityId))) return false;
        if (selectedDistrict) return comment.district_id === selectedDistrict;
        return !selectedCity || cityId === selectedCity;
    });
};

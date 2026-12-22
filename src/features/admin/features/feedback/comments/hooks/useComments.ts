import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAllComments, hideComment, deleteComment } from '@/features/stats/api/commentsApi';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useModals } from '@/features/admin/core/context/useModals';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useActionLogger } from '@/features/admin/core/hooks/useActionLogger';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import { adminUsersAPI } from '@/features/admin/features/users/api/adminUsersAPI';
import type { AdminComment, CommentAuthors } from '../types';
import { filterComments } from '../utils/filterComments';

const NO_AUTHORS: CommentAuthors = {};

export const useComments = () => {
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { withLogging } = useActionLogger();
    const { currentAdmin } = useAdmin();
    const { canDo, isSuperAdmin } = useActionGuard();
    const canSeeUsers = canDo('users');
    const adminCityIds = useMemo(() => currentAdmin?.cities || [], [currentAdmin?.cities]);
    const queryClient = useQueryClient();

    const [selectedCity, setCity] = useState<string>('');
    const [selectedDistrict, setSelectedDistrict] = useState<string>('');

    // A district belongs to one city, so it cannot stay selected when the city changes.
    const setSelectedCity = (cityId: string) => {
        setCity(cityId);
        setSelectedDistrict('');
    };

    const { data: citiesData = [] } = useQuery({
        queryKey: ['citiesList'],
        queryFn: async () => {
            const data = await adminGeoApi.getCitiesList();
            return data.cities || [];
        }
    });

    const cities = useMemo(() => {
        if (isSuperAdmin) return citiesData;
        return citiesData.filter(c => adminCityIds.includes(c.id));
    }, [citiesData, isSuperAdmin, adminCityIds]);

    const { data: districts = [], isLoading: districtsLoading } = useQuery({
        queryKey: ['districtsList', selectedCity],
        queryFn: () => adminGeoApi.getDistricts(selectedCity),
        enabled: !!selectedCity
    });

    const { data: commentsData, isLoading, isLoadingError: isError, refetch: loadData } = useQuery({
        queryKey: adminQueryKeys.comments,
        queryFn: async () => {
            const [comments, users] = await Promise.all([
                fetchAllComments() as Promise<AdminComment[]>,
                // Author emails are optional: a moderator may have no access to the users list.
                canSeeUsers ? adminUsersAPI.getUsers().catch(error => {
                    console.error('Failed to load comment authors', error);
                    return [];
                }) : []
            ]);
            const usersMap: CommentAuthors = {};
            users.forEach(u => { usersMap[u.id] = { email: u.email, role: u.role }; });
            return { comments, usersMap };
        }
    });

    const comments = commentsData?.comments;
    const usersMap = commentsData?.usersMap ?? NO_AUTHORS;

    const toggleMutation = useAdminMutation({
        mutationFn: ({ id, hidden }: { id: string, hidden: boolean }) =>
            withLogging('toggle_comment_visibility', () => hideComment(id, hidden), { id, hidden }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.comments })
    });

    const deleteMutation = useAdminMutation({
        mutationFn: (id: string) => withLogging('delete_comment', () => deleteComment(id), { id }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.comments });
            showAlert(t('common.success'), t('admin_comments.tab.delete_success'), 'success');
        }
    });

    const handleToggleHide = (id: string, currentHidden: boolean) => {
        toggleMutation.mutate({ id, hidden: !currentHidden });
    };

    const handleDelete = (id: string) => {
        showConfirm(
            t('admin_comments.tab.delete_title'),
            t('admin_comments.tab.delete_desc'),
            () => deleteMutation.mutate(id),
            { confirmVariant: 'danger', confirmText: t('admin_comments.tab.delete_btn') }
        );
    };

    const filteredComments = useMemo(() => filterComments(comments ?? [], {
        allowedCityIds: isSuperAdmin ? null : adminCityIds,
        selectedCity,
        selectedDistrict
    }), [comments, selectedCity, selectedDistrict, isSuperAdmin, adminCityIds]);

    return {
        comments: filteredComments,
        usersMap,
        loading: isLoading,
        isError,
        loadData,
        handleToggleHide,
        handleDelete,
        cities,
        districts,
        selectedCity,
        setSelectedCity,
        selectedDistrict,
        setSelectedDistrict,
        districtsLoading
    };
};

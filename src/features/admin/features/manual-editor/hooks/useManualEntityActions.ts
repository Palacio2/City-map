import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { geoQueryKeys } from '../config/geoQueryKeys';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import { adminErrorText } from '@/features/admin/core/utils/adminErrorText';
import type { Entity, EntityType, ManualSelection } from '../types';

// The admin lists, plus the public pickers and other sections showing the same data.
const AFFECTED_QUERY_KEYS: Record<EntityType, string[][]> = {
    country: [geoQueryKeys.countries, ['countries']],
    city: [geoQueryKeys.cities(), ['cities'], ['adminProfile'], ['availableCities']],
    district: [geoQueryKeys.districts(), ['districts']]
};

export function useManualEntityActions(selection: ManualSelection) {
    const { selectedCountry, selectedCity, selectedDistrict, setSelectedCountry, setSelectedCity, setSelectedDistrict } = selection;
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const queryClient = useQueryClient();
    const [createModal, setCreateModal] = useState<{ isOpen: boolean; type: EntityType; title: string }>({ isOpen: false, type: 'country', title: '' });

    const refreshLists = (type: EntityType) => {
        AFFECTED_QUERY_KEYS[type].forEach(queryKey => queryClient.invalidateQueries({ queryKey }));
    };

    /** Selecting a parent always drops its former children. */
    const selectEntity = (type: EntityType, entity: Entity | null) => {
        if (type === 'country') setSelectedCountry(entity);
        if (type === 'country') setSelectedCity(null);
        if (type === 'city') setSelectedCity(entity);
        setSelectedDistrict(type === 'district' ? entity : null);
    };

    const closeCreateModal = () => setCreateModal(prev => ({ ...prev, isOpen: false }));

    const createMutation = useAdminMutation<Entity, Error, { type: EntityType; name: string }>({
        mutationFn: ({ type, name }) => {
            if (type === 'country') return adminGeoApi.createCountry(name);
            if (type === 'city') return adminGeoApi.createCity(name, selectedCountry?.id as string);
            return adminGeoApi.createDistrict(name, selectedCity?.id as string);
        },
        onSuccess: (created, { type }) => {
            refreshLists(type);
            selectEntity(type, created || null);
            closeCreateModal();
        }
    });

    const deleteMutation = useAdminMutation<unknown, Error, { type: EntityType; id: string }>({
        mutationFn: ({ type, id }) => {
            if (type === 'country') return adminGeoApi.deleteCountry(id);
            if (type === 'city') return adminGeoApi.deleteCity(id);
            return adminGeoApi.deleteDistrict(id);
        },
        onSuccess: (_data, { type, id }) => {
            refreshLists(type);
            const selected = { country: selectedCountry, city: selectedCity, district: selectedDistrict }[type];
            if (selected?.id === id) selectEntity(type, null);
        }
    });

    const openCreateModal = (type: EntityType) => {
        const titles: Record<EntityType, string> = {
            country: t('admin_manual.sidebar.add_country'),
            city: `${t('admin_manual.sidebar.add_city')} (${selectedCountry?.name})`,
            district: `${t('admin_manual.sidebar.add_district')} (${selectedCity?.name})`
        };
        setCreateModal({ isOpen: true, type, title: titles[type] });
    };

    /** Deleting a parent deletes everything inside it, so its size is shown and its name has to be typed. */
    const describeLoss = async (type: EntityType, { id, name }: Entity) => {
        if (type === 'district') return t('admin_manual.sidebar.confirm_delete_msg', { name });
        if (type === 'city') {
            return t('admin_manual.sidebar.confirm_delete_city', { name, districts: (await adminGeoApi.getDistricts(id)).length });
        }
        const cities = await adminGeoApi.getCities(id);
        const districts = await Promise.all(cities.map(city => adminGeoApi.getDistricts(city.id)));
        return t('admin_manual.sidebar.confirm_delete_country', { name, cities: cities.length, districts: districts.flat().length });
    };

    const confirmDelete = async (type: EntityType, item: Entity) => {
        let message: string;
        try {
            message = await describeLoss(type, item);
        } catch (error) {
            showAlert(t('common.error'), adminErrorText(error, t), 'error');
            return;
        }
        showConfirm(
            t('admin_manual.sidebar.confirm_delete_title'),
            message,
            () => deleteMutation.mutate({ type, id: item.id }),
            { confirmVariant: 'danger', requiredText: type === 'district' ? undefined : item.name }
        );
    };

    return {
        selectEntity, confirmDelete, createModal, openCreateModal, closeCreateModal,
        createEntity: (name: string) => createMutation.mutate({ type: createModal.type, name }),
        isCreating: createMutation.isPending
    };
}

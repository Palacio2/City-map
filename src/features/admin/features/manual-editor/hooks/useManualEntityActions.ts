import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { geoQueryKeys } from '../config/geoQueryKeys';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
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
    const { showConfirm } = useModals();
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

    const confirmDelete = (type: EntityType, item: Entity) => {
        showConfirm(
            t('admin_manual.sidebar.confirm_delete_title'),
            t('admin_manual.sidebar.confirm_delete_msg', { name: item.name }),
            () => deleteMutation.mutate({ type, id: item.id }),
            { confirmVariant: 'danger' }
        );
    };

    return {
        selectEntity, confirmDelete, createModal, openCreateModal, closeCreateModal,
        createEntity: (name: string) => createMutation.mutate({ type: createModal.type, name }),
        isCreating: createMutation.isPending
    };
}

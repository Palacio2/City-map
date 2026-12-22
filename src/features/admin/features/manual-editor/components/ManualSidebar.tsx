import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import EntityModal from '@/features/admin/core/ui/EntityModal';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useManualEntities } from '../hooks/useManualEntities';
import { useManualEntityActions } from '../hooks/useManualEntityActions';
import type { Entity, ManualSidebarProps } from '../types';
import CityMapModal from './CityMapModal';
import SidebarList from './SidebarList';

export default function ManualSidebar(props: ManualSidebarProps) {
    const { selectedCountry, selectedCity, selectedDistrict } = props;
    const { t } = useTranslation('db');
    const { canDo, isSuperAdmin } = useActionGuard();
    const { countries, cities, districts } = useManualEntities(props);
    const { selectEntity, confirmDelete, createModal, openCreateModal, closeCreateModal, createEntity, isCreating } = useManualEntityActions(props);
    const [mapModal, setMapModal] = useState<{ isOpen: boolean; city: Entity | null }>({ isOpen: false, city: null });
    const canDelete = canDo('manual.delete');

    return (
        <div className="flex flex-col gap-3.5">
            <SidebarList
                title={t('admin_manual.sidebar.countries')}
                onAdd={canDo('manual.create.country') ? () => openCreateModal('country') : null}
                onDelete={isSuperAdmin ? country => confirmDelete('country', country) : null}
                searchPlaceholder={t('admin_manual.sidebar.search_country')}
                items={countries}
                selectedItem={selectedCountry}
                onSelect={country => selectEntity('country', country)}
            />

            {selectedCountry && (
                <SidebarList
                    title={t('admin_manual.sidebar.cities')}
                    parentName={selectedCountry.name}
                    onAdd={canDo('manual.create.city') ? () => openCreateModal('city') : null}
                    onDelete={canDelete ? city => confirmDelete('city', city) : null}
                    searchPlaceholder={t('admin_manual.sidebar.search_city')}
                    items={cities}
                    selectedItem={selectedCity}
                    onSelect={city => selectEntity('city', city)}
                    onMapClick={canDo('manual.gis') ? city => setMapModal({ isOpen: true, city }) : null}
                />
            )}

            {selectedCity && (
                <SidebarList
                    title={t('admin_manual.sidebar.districts')}
                    parentName={selectedCity.name}
                    onAdd={canDo('manual.create.district') ? () => openCreateModal('district') : null}
                    onDelete={canDelete ? district => confirmDelete('district', district) : null}
                    searchPlaceholder={t('admin_manual.sidebar.search_district')}
                    items={districts}
                    selectedItem={selectedDistrict}
                    onSelect={district => selectEntity('district', district)}
                    showEyeIcon
                />
            )}

            <EntityModal
                isOpen={createModal.isOpen}
                onClose={closeCreateModal}
                onSubmit={createEntity}
                title={createModal.title}
                placeholder={t('admin_manual.entity_modal.placeholder')}
                isSubmitting={isCreating}
            />

            <CityMapModal isOpen={mapModal.isOpen} onClose={() => setMapModal({ isOpen: false, city: null })} city={mapModal.city} />
        </div>
    );
}

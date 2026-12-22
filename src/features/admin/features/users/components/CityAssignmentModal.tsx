import { useMemo } from 'react';
import { FaMapMarkerAlt, FaSave } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import type { CityData } from '../types';
import type { CityAssignmentModalProps } from '../types/modals.types';
import CountryCitiesGroup from './CountryCitiesGroup';

const CityAssignmentModal = ({
    isOpen,
    onClose,
    selectedAdmin,
    availableCities,
    citiesFailed,
    adminCities,
    toggleCitySelection,
    setAdminCities,
    saveCityAssignments,
    processingId,
    t
}: CityAssignmentModalProps) => {
    const groupedCities = useMemo(() => {
        return availableCities.reduce((acc: Record<string, CityData[]>, city: CityData) => {
            const cName = city.countryName || t('admin_users.city_modal.other_countries');
            if (!acc[cName]) acc[cName] = [];
            acc[cName].push(city);
            return acc;
        }, {});
    }, [availableCities, t]);

    if (!isOpen || !selectedAdmin) return null;

    const modalTitle = (
        <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-primary-subtle text-primary border border-primary/20 flex items-center justify-center text-xs">
                <FaMapMarkerAlt />
            </div>
            <span className="text-sm font-bold text-textMain">{t('admin_users.city_modal.title')}</span>
        </div>
    );

    const modalActions = (
        <>
            <Button variant="cancel" size="sm" onClick={onClose} disabled={processingId === selectedAdmin.id}>
                {t('admin_users.city_modal.cancel')}
            </Button>
            <Button variant="primary" size="sm" onClick={saveCityAssignments} disabled={processingId === selectedAdmin.id}>
                {processingId === selectedAdmin.id ? t('admin_users.city_modal.saving') : <><FaSave className="text-xs" /> {t('admin_users.city_modal.save')}</>}
            </Button>
        </>
    );

    const handleToggleCountry = (citiesInCountry: CityData[]) => {
        const cityIds = citiesInCountry.map(c => c.id);
        const allSelected = cityIds.every(id => adminCities.includes(id));
        if (allSelected) {
            setAdminCities((prev: string[]) => prev.filter(id => !cityIds.includes(id)));
        } else {
            setAdminCities((prev: string[]) => [...new Set([...prev, ...cityIds])]);
        }
    };

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="600px" actions={modalActions}>
            <div className="flex flex-col gap-4">
                <div className="bg-main/50 text-textMain px-3.5 py-2.5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] text-xs flex items-center justify-between shadow-2xs">
                    <span className="text-textMuted font-medium">{t('admin_users.city_modal.assignment_for')}</span>
                    <span className="font-mono font-bold text-primary bg-primary-subtle px-2.5 py-0.5 rounded-md border border-primary/20">
                        {selectedAdmin.email}
                    </span>
                </div>

                <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-thin">
                    {citiesFailed ? (
                        <div role="alert" className="text-center text-textMuted py-8 text-xs font-medium">
                            {t('common.error')}
                        </div>
                    ) : Object.keys(groupedCities).length === 0 ? (
                        <div className="text-center text-textMuted py-8 text-xs font-medium">
                            {t('admin_users.city_modal.empty')}
                        </div>
                    ) : (
                        Object.entries(groupedCities).map(([countryName, cities]) => (
                            <CountryCitiesGroup
                                key={countryName}
                                countryName={countryName}
                                cities={cities}
                                adminCities={adminCities}
                                onToggleCountry={handleToggleCountry}
                                onToggleCity={toggleCitySelection}
                            />
                        ))
                    )}
                </div>
            </div>
        </BaseModal>
    );
};

export default CityAssignmentModal;

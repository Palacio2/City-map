import { FaUsers, FaTag, FaEnvelope } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { adminUsersAPI } from '../api/adminUsersAPI';
import { useUsersColumns } from '../hooks/useUsersColumns';
import { useUsersManager } from '../hooks/useUsersManager';
import AdminTabsModal from './AdminTabsModal';
import CityAssignmentModal from './CityAssignmentModal';
import EarlyAccessModal from './EarlyAccessModal';
import GiftSubscriptionModal from './GiftSubscriptionModal';
import PromoCodesModal from './PromoCodesModal';
import UsersToolbar from './UsersToolbar';

export default function UsersTab() {
    const { t } = useTranslation('db');
    const { currentAdmin } = useAdmin();
    const { canDo } = useActionGuard();
    const logic = useUsersManager(currentAdmin, t);

    const columns = useUsersColumns(logic);

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full pb-8 flex-1 h-full animate-fadeIn">
            {/* Хедер сторінки */}
            <div className="bg-surface p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-border shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 bg-primary/10 text-primary rounded-2xl border border-primary/30 flex items-center justify-center text-lg sm:text-xl shadow-2xs shrink-0">
                        <FaUsers />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="m-0 text-base sm:text-xl font-bold text-textMain tracking-tight">
                                {t('admin_users.tab.title')}
                            </h2>
                            <span className="text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/30 px-2 py-0.5 rounded-md">
                                {logic.processedUsers.length}
                            </span>
                        </div>
                        <p className="m-0 text-textMuted text-xs sm:text-sm mt-0.5 font-medium">
                            {t('admin_users.tab.subtitle')}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-auto">
                    <Button variant="cancel" size="md" onClick={() => logic.setSignupsOpen(true)} className="text-xs font-bold">
                        <FaEnvelope className="text-xs" /> <span>{t('admin_users.signups.title')}</span>
                    </Button>
                    {canDo('users.promo_codes') && (
                        <Button 
                            variant="primary" 
                            size="md" 
                            onClick={() => logic.setPromoModalOpen(true)}
                            className="shadow-xs text-xs font-bold"
                        >
                            <FaTag className="text-xs" /> 
                            <span>{t('admin_users.tab.btn_promo_codes')}</span>
                        </Button>
                    )}
                </div>
            </div>

            {/* Панель фільтрації та пошуку */}
            <UsersToolbar
                counts={logic.userCounts}
                filterTab={logic.filterTab}
                searchTerm={logic.searchTerm}
                loading={logic.loading}
                onFilterChange={logic.setFilterTab}
                onSearchChange={logic.setSearchTerm}
                onRefresh={logic.fetchUsers}
            />

            {/* Таблиця користувачів */}
            <div className="bg-surface rounded-2xl sm:rounded-3xl border border-border shadow-2xs overflow-hidden overflow-x-auto">
                {logic.loading ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-3 text-textMuted text-xs font-semibold">
                        <Loader variant="pulse" size="lg" />
                        <span>{t('common.loading')}</span>
                    </div>
                ) : logic.error ? (
                    <div role="alert" className="py-20 flex flex-col items-center justify-center gap-3 text-textMuted text-xs font-semibold">
                        <span>{t('common.error')}: {logic.error}</span>
                        <Button variant="cancel" size="sm" onClick={logic.fetchUsers}>{t('common.refresh')}</Button>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        data={logic.processedUsers}
                        emptyMessage={t('admin_users.tab.empty')}
                    />
                )}
            </div>

            {/* Модальні вікна */}
            <CityAssignmentModal
                isOpen={logic.cityModalOpen}
                onClose={() => logic.setCityModalOpen(false)}
                selectedAdmin={logic.selectedAdmin}
                availableCities={logic.availableCities}
                citiesFailed={logic.citiesFailed}
                adminCities={logic.adminCities}
                toggleCitySelection={logic.toggleCitySelection}
                setAdminCities={logic.setAdminCities}
                saveCityAssignments={logic.saveCityAssignments}
                processingId={logic.processingId}
                t={t}
            />

            <AdminTabsModal
                isOpen={logic.tabsModalOpen}
                onClose={() => logic.setTabsModalOpen(false)}
                selectedAdmin={logic.selectedAdmin}
                adminTabs={logic.adminTabs}
                toggleTabSelection={logic.toggleTabSelection}
                saveTabAssignments={logic.saveTabAssignments}
                processingId={logic.processingId}
                t={t}
            />

            <GiftSubscriptionModal
                isOpen={logic.giftModalOpen}
                onClose={() => logic.setGiftModalOpen(false)}
                selectedUser={logic.selectedUserForGift}
                onGrant={logic.handleGrantSubscription}
                onRevoke={logic.handleRevokeSubscription}
                t={t}
            />

            <EarlyAccessModal
                isOpen={logic.signupsOpen}
                onClose={() => logic.setSignupsOpen(false)}
                canDelete={canDo('users.delete')}
                t={t}
            />

            <PromoCodesModal
                isOpen={logic.promoModalOpen}
                onClose={() => logic.setPromoModalOpen(false)}
                adminUsersAPI={adminUsersAPI}
                t={t}
            />
        </div>
    );
}

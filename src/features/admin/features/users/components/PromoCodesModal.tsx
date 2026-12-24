import { FaTag } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { usePromoCodeForm } from '../hooks/usePromoCodeForm';
import { usePromoCodesList } from '../hooks/usePromoCodesList';
import type { PromoCodesModalProps } from '../types/modals.types';
import PromoCodeForm from './PromoCodeForm';
import PromoCodesTable from './PromoCodesTable';

const PromoCodesModal = ({ isOpen, onClose, adminUsersAPI, t }: PromoCodesModalProps) => {
    const form = usePromoCodeForm(adminUsersAPI, t);
    const list = usePromoCodesList(adminUsersAPI, isOpen, t);

    const modalTitle = (
        <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center text-lg">
                <FaTag />
            </div>
            <div className="flex flex-col">
                <h2 className="text-base sm:text-lg font-extrabold text-textMain tracking-tight m-0">
                    {t('admin_users.promo_modal.title')}
                </h2>
                <p className="text-[11px] sm:text-xs font-semibold text-textMuted m-0 mt-0.5">
                    {t('admin_users.promo_modal.subtitle')}
                </p>
            </div>
        </div>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="720px">
            <div className="flex flex-col gap-6 font-sans">
                {/* Форма створення нового коду */}
                <PromoCodeForm {...form} t={t} />

                {/* Список активних кодів */}
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 pl-1">
                        <FaTag className="text-textMuted text-[10px]" />
                        <h4 className="m-0 text-[11px] font-extrabold text-textMuted uppercase tracking-widest">
                            {t('admin_users.promo_modal.active_title')}
                        </h4>
                        <span className="bg-main border border-border text-textMain px-2 py-0.5 rounded-full text-[9px] font-mono font-bold">
                            {list.codes.length}
                        </span>
                    </div>

                    <PromoCodesTable
                        codes={list.codes}
                        isLoading={list.isLoading}
                        isError={list.isError}
                        isDeleting={list.isDeleting}
                        onRetry={list.retry}
                        onDelete={list.handleDelete}
                        t={t}
                    />
                    {list.hasNextPage && <Button disabled={list.isFetchingNextPage} onClick={list.loadMore}>
                        {t('admin_users.promo_modal.load_more')}
                    </Button>}
                </div>
            </div>
        </BaseModal>
    );
};

export default PromoCodesModal;

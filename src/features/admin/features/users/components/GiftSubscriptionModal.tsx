import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaGift, FaTrash } from 'react-icons/fa';
import { formatDay } from '@/features/admin/core/utils/formatDate';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import type { GiftSubscriptionModalProps } from '../types/modals.types';

const GiftSubscriptionModal = ({ isOpen, onClose, selectedUser, onGrant, onRevoke, t }: GiftSubscriptionModalProps) => {
    const { i18n } = useTranslation('db');
    const [days, setDays] = useState<number | string>(30);
    const [loading, setLoading] = useState(false);

    if (!isOpen || !selectedUser) return null;

    const presetDays = [7, 30, 90, 365];

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await onGrant(selectedUser.id, Number(days));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const modalTitle = (
        <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center justify-center text-xs">
                <FaGift />
            </div>
            <span className="text-sm font-bold text-textMain">{t('admin_users.gift_modal.title')}</span>
        </div>
    );

    const modalActions = (
        <>
            {selectedUser.gift && (
                <Button variant="danger" size="sm" onClick={() => onRevoke(selectedUser)} disabled={loading} className="mr-auto">
                    <FaTrash /> {t('admin_users.gift_modal.revoke_gift')}
                </Button>
            )}
            <Button variant="cancel" size="sm" onClick={onClose} disabled={loading}>
                {t('admin_users.gift_modal.cancel')}
            </Button>
            <Button variant="success" size="sm" onClick={handleSubmit} disabled={loading || !Number.isInteger(Number(days)) || Number(days) < 1 || Number(days) > 365}>
                {loading ? t('admin_users.gift_modal.granting') : <><FaGift /> {t('admin_users.gift_modal.grant_btn')}</>}
            </Button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="440px" actions={modalActions}>
            <div className="flex flex-col gap-4">
                <div className="bg-main/50 p-3.5 rounded-2xl border border-border text-xs text-textMain leading-relaxed font-medium">
                    {t('admin_users.gift_modal.desc')} <strong className="text-emerald-600 font-bold">{selectedUser.email}</strong>.
                </div>

                {selectedUser.gift && (
                    <p className="m-0 p-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-xs text-textMain leading-relaxed">
                        {t('admin_users.gift_modal.extend_note', { date: formatDay(selectedUser.gift.ends_at, i18n.language) })}
                    </p>
                )}

                <FormGroup label={t('admin_users.gift_modal.days_label')} className="mb-0">
                    <Input
                        type="number" 
                        min="1" 
                        max="365"
                        value={days}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDays(e.target.value)}
                        className="h-9 tabular-nums font-bold text-xs"
                    />
                    
                    <div className="flex gap-1.5 mt-2">
                        {presetDays.map(preset => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setDays(preset)}
                                className={`px-2.5 py-1 rounded-xl text-xs tabular-nums font-bold border transition-colors cursor-pointer ${
                                    Number(days) === preset 
                                        ? 'bg-primary-subtle border-primary/30 text-primary' 
                                        : 'bg-surface border-border hover:bg-hover text-textMuted'
                                }`}
                            >
                                {t('admin_users.gift_modal.preset_days', { count: preset })}
                            </button>
                        ))}
                    </div>
                </FormGroup>
            </div>
        </BaseModal>
    );
};

export default GiftSubscriptionModal;

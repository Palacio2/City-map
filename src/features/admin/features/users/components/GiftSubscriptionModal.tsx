import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaGift, FaCrown, FaUserShield, FaTrash } from 'react-icons/fa';
import { GIFT_PLANS } from '@shared/planRules';
import { formatDay } from '@/features/admin/core/utils/formatDate';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import { CustomSelect, SelectOption } from '@/shared/ui/CustomSelect';
import type { GiftSubscriptionModalProps } from '../types/modals.types';

const PLAN_ICONS = {
    premium: <FaCrown className="text-primary text-xs" />,
    realtor: <FaUserShield className="text-emerald-600 text-xs" />,
} satisfies Record<typeof GIFT_PLANS[number], ReactNode>;

const GiftSubscriptionModal = ({ isOpen, onClose, selectedUser, onGrant, onRevoke, t }: GiftSubscriptionModalProps) => {
    const { i18n } = useTranslation('db');
    const [planName, setPlanName] = useState<string>(GIFT_PLANS[0]);
    const [days, setDays] = useState<number | string>(30);
    const [loading, setLoading] = useState(false);
    const [revoking, setRevoking] = useState(false);

    if (!isOpen || !selectedUser) return null;

    const planOptions: SelectOption[] = GIFT_PLANS.map(plan => ({
        value: plan,
        label: t(`admin_users.plans.${plan}`),
        icon: PLAN_ICONS[plan],
        description: t(`admin_users.plans.${plan}_desc`),
    }));

    // One gift per account: the same plan adds days, another plan replaces the rest of the current gift.
    const replaced = selectedUser.gift && selectedUser.gift.plan !== planName ? selectedUser.gift : null;

    const presetDays = [7, 30, 90, 365];

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await onGrant(selectedUser.id, planName, Number(days));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleRevoke = async () => {
        if (!onRevoke) return;
        setRevoking(true);
        try {
            await onRevoke(selectedUser.id);
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setRevoking(false);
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
            {onRevoke && (
                <Button variant="danger" size="sm" onClick={handleRevoke} disabled={loading || revoking} className="mr-auto">
                    {revoking ? '...' : <><FaTrash /> {t('admin_users.gift_modal.revoke_gift', { defaultValue: 'Відкликати подарунок' })}</>}
                </Button>
            )}
            <Button variant="cancel" size="sm" onClick={onClose} disabled={loading || revoking}>
                {t('admin_users.gift_modal.cancel')}
            </Button>
            <Button variant="success" size="sm" onClick={handleSubmit} disabled={loading || revoking || !Number.isInteger(Number(days)) || Number(days) < 1 || Number(days) > 365}>
                {loading ? t('admin_users.gift_modal.granting') : <><FaGift /> {t(replaced ? 'admin_users.gift_modal.replace_btn' : 'admin_users.gift_modal.grant_btn')}</>}
            </Button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="440px" actions={modalActions}>
            <div className="flex flex-col gap-4">
                <div className="bg-main/50 p-3.5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] text-xs text-textMain leading-relaxed font-medium">
                    {t('admin_users.gift_modal.desc')} <strong className="text-emerald-600 font-bold">{selectedUser.email}</strong>.
                </div>

                <FormGroup label={t('admin_users.gift_modal.plan_label')} className="mb-0">
                    <CustomSelect
                        options={planOptions}
                        value={planName}
                        onChange={(val) => setPlanName(String(val))}
                    />
                </FormGroup>

                {replaced && (
                    <p role="alert" className="m-0 p-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-xs text-textMain leading-relaxed">
                        {t('admin_users.gift_modal.replace_warning', {
                            plan: t(`admin_users.plans.${replaced.plan}`),
                            date: formatDay(replaced.ends_at, i18n.language)
                        })}
                    </p>
                )}

                <FormGroup label={t('admin_users.gift_modal.days_label')} className="mb-0">
                    <Input
                        type="number" 
                        min="1" 
                        max="365"
                        value={days}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDays(e.target.value)}
                        className="h-9 font-mono font-bold text-xs"
                    />
                    
                    <div className="flex gap-1.5 mt-2">
                        {presetDays.map(preset => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setDays(preset)}
                                className={`px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                                    Number(days) === preset 
                                        ? 'bg-primary-subtle border-primary/30 text-primary' 
                                        : 'bg-surface border-[#d6ccbf] dark:border-[#4a3f37] hover:bg-hover text-textMuted'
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

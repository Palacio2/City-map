import { useId } from 'react';
import { FaPercent, FaPlus } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { Input } from '@/features/admin/core/ui/Input';
import { CustomSelect, type SelectOption } from '@/shared/ui/CustomSelect';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { usePromoCodeForm } from '../hooks/usePromoCodeForm';

type PromoCodeFormProps = ReturnType<typeof usePromoCodeForm> & { t: TranslateFn };

export default function PromoCodeForm({
    code, percentOff, duration, validCode, isCreating, changeCode, changePercentOff, changeDuration, handleCreate, t
}: PromoCodeFormProps) {
    const id = useId();
    const durationOptions: SelectOption[] = [
        { value: 'once', label: t('admin_users.promo_modal.once') },
        { value: 'repeating', label: t('admin_users.promo_modal.repeating') },
        { value: 'forever', label: t('admin_users.promo_modal.forever') }
    ];

    return (
        <div className="flex flex-col gap-4 mb-2">
            <div className="flex items-center gap-2 text-textMain font-bold text-xs sm:text-sm pl-1">
                <FaPlus className="text-emerald-500 text-[10px]" />
                <span>{t('admin_users.promo.new_code')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
                <div className="sm:col-span-5 flex flex-col gap-1.5">
                    <label htmlFor={`${id}-code`} className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest pl-1">{t('admin_users.promo_modal.code_label')}</label>
                    <Input
                        id={`${id}-code`}
                        type="text"
                        placeholder={t('admin_users.promo.placeholder')}
                        value={code}
                        onChange={e => changeCode(e.target.value)}
                        className="uppercase font-mono font-bold h-10 text-xs sm:text-sm bg-surface"
                        disabled={isCreating}
                    />
                </div>

                <div className="sm:col-span-3 flex flex-col gap-1.5 relative">
                    <label htmlFor={`${id}-off`} className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest pl-1">{t('admin_users.promo_modal.off_label')}</label>
                    <div className="relative">
                        <Input
                            id={`${id}-off`}
                            type="number"
                            min="1" 
                            max="100" 
                            value={percentOff}
                            onChange={e => changePercentOff(Number(e.target.value))}
                            className="font-mono font-bold h-10 text-xs sm:text-sm bg-surface pl-8"
                            disabled={isCreating}
                        />
                        <FaPercent className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted text-[10px]" />
                    </div>
                </div>

                <div className="sm:col-span-4 flex flex-col gap-1.5">
                    <label className="text-[10px] font-extrabold text-textMuted uppercase tracking-widest pl-1">{t('admin_users.promo_modal.duration_label')}</label>
                    <CustomSelect
                        options={durationOptions}
                        value={duration}
                        onChange={(val) => changeDuration(String(val))}
                        disabled={isCreating}
                        size="md"
                    />
                </div>
            </div>

            <Button
                variant="primary"
                size="md"
                onClick={handleCreate}
                disabled={isCreating || !validCode}
                className="w-full h-10 shadow-xs rounded-xl text-sm font-bold mt-1"
            >
                {isCreating ? t('common.creating') : t('admin_users.promo.create_btn')}
            </Button>
        </div>
    );
}

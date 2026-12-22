import { FaInfoCircle, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaPlus } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import { CustomSelect, type SelectOption } from '@/shared/ui/CustomSelect';

interface NotificationFormProps {
    message: string;
    onMessageChange: (message: string) => void;
    type: string;
    onTypeChange: (type: string) => void;
    onSubmit: () => void;
    creating: boolean;
}

export function NotificationForm({ message, onMessageChange, type, onTypeChange, onSubmit, creating }: NotificationFormProps) {
    const { t } = useTranslation('db');

    const typeOptions: SelectOption[] = [
        { value: 'info', label: t('admin_notifications.types.info'), icon: <FaInfoCircle className="text-primary text-xs" /> },
        { value: 'success', label: t('admin_notifications.types.success'), icon: <FaCheckCircle className="text-emerald-600 text-xs" /> },
        { value: 'warning', label: t('admin_notifications.types.warning'), icon: <FaExclamationTriangle className="text-amber-500 text-xs" /> },
        { value: 'error', label: t('admin_notifications.types.error'), icon: <FaTimesCircle className="text-rose-500 text-xs" /> }
    ];

    return (
        <div className="bg-surface p-4 rounded-2xl border border-border shadow-xs flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div className="flex-1">
                <FormGroup label={t('admin_notifications.tab.col_message')} className="mb-0">
                    <Input
                        type="text"
                        value={message}
                        onChange={(e) => onMessageChange(e.target.value)}
                        placeholder={t('admin_notifications.tab.placeholder')}
                        className="h-9 text-xs font-semibold"
                    />
                </FormGroup>
            </div>
            <div className="w-full sm:w-44">
                <FormGroup label={t('admin_notifications.tab.col_type')} className="mb-0">
                    <CustomSelect
                        options={typeOptions}
                        value={type}
                        onChange={(val) => onTypeChange(String(val))}
                    />
                </FormGroup>
            </div>
            <div className="shrink-0">
                <Button
                    variant="primary"
                    size="md"
                    onClick={onSubmit}
                    disabled={creating || !message.trim()}
                    className="w-full sm:w-auto h-9"
                >
                    {creating ? t('admin_notifications.tab.processing') : <><FaPlus className="text-xs" /> {t('admin_notifications.tab.publish')}</>}
                </Button>
            </div>
        </div>
    );
}

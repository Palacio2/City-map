import { useTranslation } from 'react-i18next';
import type { AlertState, AlertType } from '../types/ui.types';
import { AlertIcon } from './AlertIcon';
import BaseModal from './BaseModal';
import { Button } from './Button';

const ICON_BOX_CLASSES: Record<AlertType, string> = {
    error: 'bg-danger-subtle border-danger/20',
    success: 'bg-success-subtle border-success/20',
    warning: 'bg-warning-subtle border-warning/20',
    info: 'bg-primary-subtle border-primary/20',
};

export const AlertDialog = ({ state, onClose }: { state: AlertState; onClose: () => void }) => {
    const { t } = useTranslation('db');

    return (
        <BaseModal
            isOpen={state.isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center gap-2">
                    <AlertIcon type={state.type} />
                    <span className="text-sm font-semibold text-textMain">{state.title}</span>
                </div>
            }
            maxWidth="380px"
            actions={
                <Button variant={state.type === 'error' ? 'danger' : 'primary'} size="sm" onClick={onClose} className="w-full">
                    {t('common.ok')}
                </Button>
            }
        >
            <div className="flex flex-col gap-3 text-center">
                <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center border ${ICON_BOX_CLASSES[state.type]}`}>
                    <AlertIcon type={state.type} size="text-xl" />
                </div>
                <p className="text-sm text-textMain leading-relaxed m-0 font-medium mt-2">
                    {state.message}
                </p>
            </div>
        </BaseModal>
    );
};

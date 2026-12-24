import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AlertType, ConfirmState } from '../types/ui.types';
import { AlertIcon } from './AlertIcon';
import BaseModal from './BaseModal';
import { Button, type ButtonProps } from './Button';
import { FormGroup, Input } from './Input';

const ICON_TYPES: Record<NonNullable<ButtonProps['variant']>, AlertType> = {
    danger: 'error', warning: 'warning', success: 'success', primary: 'info', cancel: 'info',
};

interface ConfirmDialogProps {
    state: ConfirmState;
    onClose: () => void;
    onConfirm: () => void;
}

export const ConfirmDialog = ({ state, onClose, onConfirm }: ConfirmDialogProps) => {
    const { t } = useTranslation('db');
    const [typedText, setTypedText] = useState('');
    const isBlocked = Boolean(state.requiredText) && typedText.trim() !== state.requiredText?.trim();

    return (
        <BaseModal
            isOpen={state.isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center gap-2">
                    <AlertIcon type={ICON_TYPES[state.confirmVariant]} />
                    <span className="text-sm font-semibold text-textMain">{state.title}</span>
                </div>
            }
            maxWidth="420px"
            actions={
                <>
                    <Button variant="cancel" size="sm" onClick={onClose} disabled={state.isLoading}>
                        {state.cancelText}
                    </Button>
                    <Button variant={state.confirmVariant} size="sm" onClick={onConfirm} disabled={state.isLoading || isBlocked}>
                        {state.isLoading ? t('common.loading') : state.confirmText}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-3">
                <p className="text-sm text-textMain leading-relaxed m-0 font-medium">
                    {state.message}
                </p>
                {state.requiredText && (
                    <FormGroup label={t('admin_panel.confirm.type_name', { text: state.requiredText })} className="mb-0">
                        <Input value={typedText} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTypedText(e.target.value)} autoComplete="off" />
                    </FormGroup>
                )}
            </div>
        </BaseModal>
    );
};

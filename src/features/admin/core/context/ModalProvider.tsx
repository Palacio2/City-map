import React, { useState, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertDialog } from '../ui/AlertDialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import type { AlertState, ConfirmState, ModalContextType } from '../types/ui.types';
import { ModalContext } from './ModalContext';

export const ModalProvider = ({ children }: { children: React.ReactNode }) => {
    const { t } = useTranslation('db');
    const lastConfirmId = useRef(0);
    const [confirmState, setConfirmState] = useState<ConfirmState>({
        id: 0, isOpen: false, title: '', message: '', onConfirm: null,
        confirmText: '', cancelText: '', confirmVariant: 'danger', isLoading: false
    });
    const [alertState, setAlertState] = useState<AlertState>({
        isOpen: false, title: '', message: '', type: 'info'
    });

    const showConfirm = useCallback<ModalContextType['showConfirm']>((title, message, onConfirm, options = {}) => {
        setConfirmState({
            id: ++lastConfirmId.current,
            isOpen: true, title, message, onConfirm,
            confirmText: options.confirmText || t('common.confirm'),
            cancelText: options.cancelText || t('common.cancel'),
            confirmVariant: options.confirmVariant || 'danger',
            requiredText: options.requiredText,
            isLoading: false
        });
    }, [t]);

    const showAlert = useCallback<ModalContextType['showAlert']>((title, message, type = 'info') => {
        setAlertState({ isOpen: true, title, message, type });
    }, []);

    const closeConfirm = useCallback(() => setConfirmState(prev => ({ ...prev, isOpen: false })), []);
    const closeAlert = useCallback(() => setAlertState(prev => ({ ...prev, isOpen: false })), []);

    const handleConfirmSubmit = async () => {
        const { id, onConfirm } = confirmState;
        if (!onConfirm) return;
        // Another confirmation may be opened while this one is running: update only our own.
        const updateOwn = (patch: Partial<ConfirmState>) =>
            setConfirmState(prev => prev.id === id ? { ...prev, ...patch } : prev);

        updateOwn({ isLoading: true });
        try {
            await onConfirm();
            updateOwn({ isOpen: false });
        } catch (error) {
            console.error(error);
            updateOwn({ isLoading: false });
            showAlert(t('common.error'), error instanceof Error ? error.message : String(error), 'error');
        }
    };

    const value = useMemo(() => ({ showConfirm, showAlert }), [showConfirm, showAlert]);

    return (
        <ModalContext.Provider value={value}>
            {children}
            <ConfirmDialog key={confirmState.id} state={confirmState} onClose={closeConfirm} onConfirm={handleConfirmSubmit} />
            <AlertDialog state={alertState} onClose={closeAlert} />
        </ModalContext.Provider>
    );
};

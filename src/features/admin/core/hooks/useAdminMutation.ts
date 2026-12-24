import { useMutation, UseMutationOptions, UseMutationResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminErrorText } from '../utils/adminErrorText';
import { useModals } from '../context/useModals';

export function useAdminMutation<TData = unknown, TError = Error, TVariables = void, TContext = unknown>(
    options: UseMutationOptions<TData, TError, TVariables, TContext>
): UseMutationResult<TData, TError, TVariables, TContext> {
    const { t } = useTranslation('db');
    const { showAlert } = useModals();

    return useMutation<TData, TError, TVariables, TContext>({
        ...options,
        onError: (...args) => {
            const [error] = args;
            showAlert(t('common.error'), adminErrorText(error, t), 'error');
            if (options?.onError) {
                options.onError(...args);
            }
        },
    });
}



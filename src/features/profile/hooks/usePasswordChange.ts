import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { mapSupabaseError } from '@/shared/utils/errorHandler';
import { updatePassword } from '../api/profileApi';
import { getChangePasswordSchema } from '../validation';
import type { ChangePasswordFormValues } from '../validation';
import type { StatusMessage } from '../types';
import { useSuccessTimer } from './useSuccessTimer';

const NO_MESSAGE: StatusMessage = { type: '', text: '' };
const HIDDEN = { new: false, confirm: false };

export const usePasswordChange = (isOpen: boolean, onSuccessClose: () => void) => {
  const { t } = useTranslation('db');
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(NO_MESSAGE);
  const [showPasswords, setShowPasswords] = useState(HIDDEN);
  const scheduleClose = useSuccessTimer(isOpen);

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(getChangePasswordSchema(t)),
    mode: 'onTouched',
    defaultValues: { newPassword: '', confirmPassword: '' }
  });

  const { reset } = form;

  // The sheet stays mounted while hidden: do not keep typed passwords or an old result in it.
  useEffect(() => {
    if (isOpen) return;
    reset();
    setStatusMessage(NO_MESSAGE);
    setShowPasswords(HIDDEN);
  }, [isOpen, reset]);

  const togglePasswordVisibility = (field: 'new' | 'confirm') => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const mutation = useMutation({
    mutationFn: async (data: ChangePasswordFormValues) => {
      await updatePassword(data.newPassword);
    },
    onSuccess: () => {
      setStatusMessage({ type: 'success', text: t('profile.password_page.success') });
      reset();
      scheduleClose(onSuccessClose);
    },
    onError: (error: unknown) => {
      setStatusMessage({ type: 'error', text: mapSupabaseError(error, t) });
    }
  });

  const onSubmit = form.handleSubmit((data) => {
    setStatusMessage(NO_MESSAGE);
    mutation.mutate(data);
  });

  const securityTips = t('profile.password_page.tips', { returnObjects: true });
  let parsedTips: string[] = [];
  try {
    const tips: unknown = typeof securityTips === 'string' ? JSON.parse(securityTips) : securityTips;
    if (Array.isArray(tips)) parsedTips = tips.filter((tip): tip is string => typeof tip === 'string');
  } catch { /* Missing or malformed translations must not break password recovery. */ }

  return {
    form,
    onSubmit,
    statusMessage,
    isSaving: mutation.isPending,
    showPasswords,
    togglePasswordVisibility,
    parsedTips
  };
};

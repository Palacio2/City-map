import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { mapSupabaseError } from '@/shared/utils/errorHandler';
import { updateProfile } from '../api/profileApi';
import { getProfileEditSchema } from '../validation';
import type { ProfileEditFormValues } from '../validation';
import type { StatusMessage } from '../types';
import { useProfile } from './useProfile';
import { useSuccessTimer } from './useSuccessTimer';

const NO_MESSAGE: StatusMessage = { type: '', text: '' };

export const useProfileEdit = (isOpen: boolean, onSuccessClose: () => void) => {
  const { t } = useTranslation('db');
  const queryClient = useQueryClient();
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(NO_MESSAGE);
  const [originalEmail, setOriginalEmail] = useState<string>('');

  const form = useForm<ProfileEditFormValues>({
    resolver: zodResolver(getProfileEditSchema(t)),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', phone: '' }
  });

  const { profile } = useProfile();
  const scheduleClose = useSuccessTimer(isOpen);

  // The sheet stays mounted while hidden: an old result must not greet the next edit.
  useEffect(() => {
    if (!isOpen) setStatusMessage(NO_MESSAGE);
  }, [isOpen]);

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || ''
      });
      setOriginalEmail(profile.email || '');
    }
  }, [profile, form]);

  const mutation = useMutation({
    mutationFn: async (data: ProfileEditFormValues) => {
      const email = data.email.trim();
      const isEmailChanged = email !== originalEmail;
      await updateProfile({
        full_name: data.name.trim(),
        phone: data.phone,
        ...(isEmailChanged ? { email } : {})
      });
      return { email, isEmailChanged };
    },
    onSuccess: ({ email, isEmailChanged }) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });

      if (isEmailChanged) {
        setStatusMessage({ type: 'success', text: t('profile.edit_page.email_update_sent') });
        setOriginalEmail(email);
      } else {
        setStatusMessage({ type: 'success', text: t('profile.edit_page.success') });
        scheduleClose(onSuccessClose);
      }
    },
    onError: (error: unknown) => {
      setStatusMessage({ type: 'error', text: mapSupabaseError(error, t) });
    }
  });

  const onSubmit = form.handleSubmit((data) => {
    setStatusMessage(NO_MESSAGE);
    
    if (data.phone && !isValidPhoneNumber(data.phone)) {
      setStatusMessage({ type: 'error', text: t('profile.edit_page.errors.phone_invalid') });
      return;
    }
    
    mutation.mutate(data);
  });

  return {
    form,
    onSubmit,
    statusMessage,
    isSaving: mutation.isPending,
    originalEmail
  };
};

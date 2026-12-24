import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { setRememberSession, takeSessionExpired } from '@/shared/api/authStorage';
import { loginUser } from '../api/authApi';
import { getLoginSchema } from '../validation';
import type { LoginFormValues } from '../validation';
import { useSocialLogin } from './useSocialLogin';
import { STORAGE_KEYS } from '@/shared/config/constants';

export const useLoginForm = () => {
  const { t } = useTranslation('db');
  const [globalError, setGlobalError] = useState(() => takeSessionExpired() ? t('auth.errors.session_expired') : '');

  const { socialLogin, isSocialLoading } = useSocialLogin(setGlobalError);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(getLoginSchema(t)),
    defaultValues: {
      email: '',
      rememberMe: localStorage.getItem(STORAGE_KEYS.REMEMBER_ME) !== 'false'
    }
  });

  const mutation = useMutation({
    mutationFn: (values: LoginFormValues) => {
      setRememberSession(Boolean(values.rememberMe));
      return loginUser(values);
    },
    onSuccess: (_, variables) => {
      // useAuthRedirect leaves the page as soon as the session appears.
      localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, String(Boolean(variables.rememberMe)));
    },
    onError: (e: Error & { status?: number }) => {
      setGlobalError(e.status === 429 ? t('auth.errors.too_many_requests') : t('auth.errors.login_failed'));
    }
  });

  const onSubmit = form.handleSubmit((data) => {
    setGlobalError('');
    mutation.mutate(data);
  });

  return {
    form,
    onSubmit,
    globalError,
    isLoading: mutation.isPending || isSocialLoading,
    socialLogin
  };
};
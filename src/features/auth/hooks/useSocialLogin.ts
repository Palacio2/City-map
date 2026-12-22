import { useLocation } from 'react-router-dom';
import { setRememberSession } from '@/shared/api/authStorage';
import { rememberReturnPath, returnPathFrom } from '../utils/returnPath';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { signInWithProvider } from '../api/authApi';

export const useSocialLogin = (setGlobalError: (err: string) => void) => {
  const { t } = useTranslation('db');
  const returnPath = returnPathFrom(useLocation().state);
  const [isSocialLoading, setIsSocialLoading] = useState<boolean>(false);

  const socialLogin = async (provider: 'google') => {
    try {
      setIsSocialLoading(true);
      setGlobalError('');
      setRememberSession(true);
      rememberReturnPath(returnPath);
      await signInWithProvider(provider);
    } catch {
      setGlobalError(t('auth.errors.generic'));
      setIsSocialLoading(false);
    }
  };

  return { socialLogin, isSocialLoading };
};
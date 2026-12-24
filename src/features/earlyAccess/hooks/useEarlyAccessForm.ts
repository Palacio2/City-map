import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { DEFAULT_LANGUAGE } from '@shared/languages';
import type { PaidPlan } from '@shared/planRules';
import { useAuth } from '@/features/auth/context/useAuth';
import { joinEarlyAccess } from '../api/earlyAccessApi';

export const useEarlyAccessForm = () => {
  const { i18n } = useTranslation('db');
  const { user } = useAuth();
  const [typedEmail, setEmail] = useState<string | null>(null);
  const [plan, setPlan] = useState<PaidPlan | null>(null);
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const { mutate, isPending, isError, isSuccess } = useMutation({ mutationFn: joinEarlyAccess });

  // The account address is suggested until the visitor types another one.
  const email = typedEmail ?? user?.email ?? '';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!consent || isPending) return;
    mutate({ email, plan, note, website, language: i18n.resolvedLanguage ?? DEFAULT_LANGUAGE });
  };

  return {
    email, setEmail, plan, setPlan, note, setNote, consent, setConsent, website, setWebsite,
    isPending, isError, isSuccess, handleSubmit,
  };
};

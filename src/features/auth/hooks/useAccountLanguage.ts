import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { User } from '@supabase/supabase-js';
import { isLanguage } from '@shared/languages';
import { saveAccountLanguage } from '../api/authApi';

/** Keeps the language of the letters (password, email, sign-in codes) the same as the language of the site. */
export const useAccountLanguage = (user: User | null) => {
  const { i18n } = useTranslation('db');
  const language = i18n.resolvedLanguage;
  const userId = user?.id;
  const savedLanguage: unknown = user?.user_metadata?.locale;

  useEffect(() => {
    if (!userId || !isLanguage(language) || language === savedLanguage) return;
    // Not worth bothering the person: the next visit tries again.
    saveAccountLanguage(language).catch(error => { console.warn('[AccountLanguage]', error); });
  }, [userId, language, savedLanguage]);
};

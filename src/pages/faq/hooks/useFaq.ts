import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { safeParse } from '@/shared/utils/jsonParser';
import type { FaqItem } from '../types';

export const useFaq = () => {
  const { t } = useTranslation('db');
  const [activeCategory, setActiveCategory] = useState<string>('general');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const rawQuestions = t(`faq.questions.${activeCategory}`, { returnObjects: true });

  const questions = useMemo<FaqItem[]>(() => {
    const parsed = safeParse<FaqItem[]>(rawQuestions, []);
    return Array.isArray(parsed) ? parsed : [];
  }, [rawQuestions]);

  const selectCategory = (id: string) => {
    setActiveCategory(id);
    setOpenIndex(null);
  };

  const toggleQuestion = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index));
  };

  return { activeCategory, openIndex, questions, selectCategory, toggleQuestion };
};

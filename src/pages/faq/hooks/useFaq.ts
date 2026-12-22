import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { safeParse } from '@/shared/utils/jsonParser';
import { FAQ_CATEGORIES } from '../config/categories';
import type { FaqItem } from '../types';

export const useFaq = () => {
  const { t } = useTranslation('db');
  const [activeCategory, setActiveCategory] = useState<string>('general');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const questionsByCategory = useMemo(() => new Map(FAQ_CATEGORIES.map(({ id }) => {
    const parsed = safeParse<FaqItem[]>(t(`faq.questions.${id}`, { returnObjects: true }), []);
    return [id, Array.isArray(parsed) ? parsed : []];
  })), [t]);
  const questions = questionsByCategory.get(activeCategory) ?? [];
  const categories = FAQ_CATEGORIES.filter(({ id }) => questionsByCategory.get(id)?.length);

  const selectCategory = (id: string) => {
    setActiveCategory(id);
    setOpenIndex(null);
  };

  const toggleQuestion = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index));
  };

  return { categories, activeCategory, openIndex, questions, selectCategory, toggleQuestion };
};

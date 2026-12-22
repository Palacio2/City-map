import { useMemo } from 'react';
import type { IconType } from 'react-icons';
import { useTranslation } from 'react-i18next';
import { safeParse } from '@/shared/utils/jsonParser';
import { AUDIENCE_FALLBACK_ICON, AUDIENCE_ICONS, FEATURE_FALLBACK_ICON, FEATURE_ICONS } from '../config/icons';
import type { DataSource, FeatureItem, TextSection } from '../types';

type Texts = Record<string, string>;

const parseList = <T,>(data: unknown): T[] => {
  const parsed = safeParse<T[]>(data, []);
  return Array.isArray(parsed) ? parsed : [];
};

const withIcons = (items: TextSection[], icons: IconType[], fallback: IconType): FeatureItem[] =>
  items.map((item, i) => ({ ...item, icon: icons[i] || fallback }));

/** The page copy is stored as JSON inside translation values. */
export const useAboutContent = () => {
  const { t } = useTranslation('db');

  return useMemo(() => ({
    seo: safeParse<Texts>(t('about.seo', { returnObjects: true }), {}),
    hero: safeParse<Texts>(t('about.hero', { returnObjects: true }), {}),
    sections: safeParse<Texts>(t('about.sections', { returnObjects: true }), {}),
    mission: safeParse<Texts>(t('about.mission', { returnObjects: true }), {}),
    cta: safeParse<Texts>(t('about.cta', { returnObjects: true }), {}),
    features: withIcons(parseList<TextSection>(t('about.features', { returnObjects: true })), FEATURE_ICONS, FEATURE_FALLBACK_ICON),
    processSteps: parseList<TextSection>(t('about.process', { returnObjects: true })),
    dataSources: parseList<DataSource>(t('about.data_sources', { returnObjects: true })),
    audience: withIcons(parseList<TextSection>(t('about.audience', { returnObjects: true })), AUDIENCE_ICONS, AUDIENCE_FALLBACK_ICON),
  }), [t]);
};

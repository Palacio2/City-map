import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { SITE_URL } from '@shared/siteConfig';
import { setDefaultTexts, setTag } from '@/shared/seo/head';

const PUBLIC_PAGES: readonly string[] = [ROUTES.home, ROUTES.about, ROUTES.contacts, ROUTES.faq, ROUTES.terms, ROUTES.privacy, ROUTES.subscription];
const isPublic = (path: string) => PUBLIC_PAGES.includes(path) || path.startsWith(`${ROUTES.map}/`) || path.startsWith(`${ROUTES.city}/`);

/** Address and default texts of every page; a page with its own SeoMeta replaces the texts. */
export default function DefaultSeo() {
  const { t } = useTranslation('db');
  const path = useLocation().pathname.replace(/(.)\/+$/, '$1');
  const title = t('seo.default.title');
  const description = t('seo.default.desc');
  useEffect(() => setDefaultTexts({ title, description }), [title, description]);
  useEffect(() => {
    setTag('meta', ['property', 'og:url'], SITE_URL + path);
    setTag('meta', ['name', 'robots'], isPublic(path) ? 'index, follow' : 'noindex');
    setTag('link', ['rel', 'canonical'], isPublic(path) ? SITE_URL + path : null);
  }, [path]);
  return null;
}

import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { SITE_URL } from '@shared/siteConfig';

const PUBLIC_PAGES: readonly string[] = [ROUTES.home, ROUTES.about, ROUTES.contacts, ROUTES.faq, ROUTES.terms, ROUTES.privacy, ROUTES.subscription];
const isPublic = (path: string) => PUBLIC_PAGES.includes(path) || path.startsWith(`${ROUTES.map}/`) || path.startsWith(`${ROUTES.city}/`);

/** Address and default texts of every page; a page with its own SeoMeta replaces the texts. */
export default function DefaultSeo() {
  const { t } = useTranslation('db');
  const path = useLocation().pathname.replace(/(.)\/+$/, '$1');
  const title = t('seo.default.title');
  const description = t('seo.default.desc');
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={SITE_URL + path} />
      <meta name="robots" content={isPublic(path) ? 'index, follow' : 'noindex'} />
      {isPublic(path) && <link rel="canonical" href={SITE_URL + path} />}
    </Helmet>
  );
}

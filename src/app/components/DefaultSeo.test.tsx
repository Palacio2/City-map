import { cleanup, render, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { ROUTES } from '@shared/routes';
import { SITE_URL } from '@shared/siteConfig';
import SeoMeta from '@/shared/seo/SeoMeta';
import sitemap from '../../../public/sitemap.xml?raw';
import DefaultSeo from './DefaultSeo';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const show = (path: string) => render(
  <HelmetProvider><MemoryRouter initialEntries={[path]}><DefaultSeo /><SeoMeta title="Page" description="About it" /></MemoryRouter></HelmetProvider>);
const attribute = (selector: string, name: string) => [...document.head.querySelectorAll(selector)].map(node => node.getAttribute(name));
afterEach(cleanup);

it.each([ROUTES.about, ROUTES.faq, '/map/Poland/Wroclaw'])('%s has one description and its own address', async path => {
  show(path);
  await waitFor(() => expect(attribute('link[rel=canonical]', 'href')).toEqual([SITE_URL + path]));
  expect(attribute('meta[name=description]', 'content')).toEqual(['About it']);
  expect(attribute('meta[name=robots]', 'content')).toEqual(['index, follow']);
});
it('keeps personal pages out of search results', async () => {
  show(ROUTES.profile);
  await waitFor(() => expect(attribute('meta[name=robots]', 'content')).toEqual(['noindex']));
  expect(attribute('link[rel=canonical]', 'href')).toEqual([]);
});
it('the sitemap lists only existing addresses of this site', () => {
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].replace(SITE_URL, ''));
  expect(pages.length).toBeGreaterThan(3);
  for (const page of pages) expect(Object.values(ROUTES)).toContain(page);
});

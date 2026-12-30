import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { ROUTES } from '@shared/routes';
import { SITE_URL } from '@shared/siteConfig';
import SeoMeta from '@/shared/seo/SeoMeta';
import sitemap from '../../../public/sitemap.xml?raw';
import DefaultSeo from './DefaultSeo';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const show = (path: string) => render(
  <MemoryRouter initialEntries={[path]}><DefaultSeo /><SeoMeta title="Page" description="About it" /></MemoryRouter>);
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
it('a page without its own texts gets the default ones back, and the tags of index.html are reused', () => {
  document.head.innerHTML = '<title>Old</title><meta name="description" content="Old"><meta property="og:title" content="Old">';
  const tree = (own: boolean) => <MemoryRouter><DefaultSeo />{own && <SeoMeta title="Page" description="About it" />}</MemoryRouter>;
  const view = render(tree(true));
  expect(document.title).toBe('Page');
  expect(attribute('meta[property="og:title"]', 'content')).toEqual(['Page']);
  view.rerender(tree(false));
  expect(document.title).toBe('seo.default.title');
  expect(attribute('meta[name=description]', 'content')).toEqual(['seo.default.desc']);
});
it('the sitemap lists only existing addresses of this site', () => {
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].replace(SITE_URL, ''));
  expect(pages.length).toBeGreaterThan(3);
  for (const page of pages) expect(Object.values(ROUTES)).toContain(page);
});

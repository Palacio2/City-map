import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import DistrictPdfTemplate from './DistrictPdfTemplate';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pl' } }) }));

const district = {
  id: '1', name: 'Obolon', country: 'Ukraine', updated_at: null, photo_url: 'https://photos.invalid/1.jpg',
  filterData: { general: {}, ...Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map(key => [key, {
    key, rating: 5, icon: '', fields: { [`${key}_ok`]: { key: `${key}_ok`, value: false, type: 'boolean' } },
  }])) },
} as unknown as TransformedDistrict;

beforeEach(() => { vi.useFakeTimers({ now: new Date(2026, 9, 3, 12) }); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

it('falls back to the photo URL when the photo could not be converted', () => {
  const { container } = render(<DistrictPdfTemplate district={district} photoOverride={null} />);
  expect(container.innerHTML).toContain('https://photos.invalid/1.jpg');
});

it('prints the report date in the application language', () => {
  render(<DistrictPdfTemplate district={district} />);
  expect(screen.getByText(/district\.pdf\.report_date/)).toHaveTextContent(': 3.10.2026');
});

it('moves the cards that would cover the footer to the next page', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) { return this.hasAttribute('data-pdf-footer') ? 1000 : 400; });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(250);
  const { container } = render(<DistrictPdfTemplate district={district} />);
  const pages = container.querySelectorAll('.pdf-page');
  expect(pages).toHaveLength(2);
  expect(pages[1]).toHaveTextContent('groups.e');
  expect(pages[1]).toHaveTextContent('district.enums.no');
});

it('prints the view it was made from: scores with explanations or figures', () => {
  const scored = { ...district, scores: [{ key: 'transport', score: 8.8, place: 4, of: 29, facts: { stop: 96, weekday: 15.3, saturday: 12.1 } }] } as TransformedDistrict;
  const { container, rerender } = render(<DistrictPdfTemplate district={scored} view="scores" />);
  expect(container).toHaveTextContent('district.scores.why.transport district.scores.place');
  expect(container).not.toHaveTextContent('groups.a');
  rerender(<DistrictPdfTemplate district={scored} view="figures" />);
  expect(container).toHaveTextContent('groups.a');
  expect(container).not.toHaveTextContent('district.scores.why.transport');
  rerender(<DistrictPdfTemplate district={district} view="scores" />);
  expect(container).toHaveTextContent('groups.a');
});

it('prints a rating only where there is one', () => {
  const [rated, unrated] = [5, 0].map(rating => ({ ...district, filterData: { general: {}, a: { key: 'a', rating, icon: '', fields: {} } } }) as unknown as TransformedDistrict);
  const { rerender } = render(<DistrictPdfTemplate district={rated} />);
  expect(screen.getByText('5.0')).toBeInTheDocument();
  rerender(<DistrictPdfTemplate district={unrated} />);
  expect(screen.getByText('groups.a').parentElement?.nextElementSibling).toBeNull();
});

it('carries the agency of the realtor instead of the site name, with its contacts on every page', () => {
  const brand = { agencyName: 'NextHome', phone: '+48 1', website: 'nexthome.pl', comments: 'Quiet street', logo: null };
  const { container, rerender } = render(<DistrictPdfTemplate district={district} brand={brand} />);
  expect(screen.getByText('NextHome')).toBeInTheDocument();
  expect(screen.getByText('Quiet street')).toBeInTheDocument();
  expect(screen.getAllByText('NextHome · +48 1 · nexthome.pl')).toHaveLength(container.querySelectorAll('.pdf-page').length);
  rerender(<DistrictPdfTemplate district={district} brand={{ ...brand, logo: 'data:image/png;base64,AA' }} />);
  expect(screen.getByAltText('NextHome')).toHaveAttribute('src', 'data:image/png;base64,AA');
});

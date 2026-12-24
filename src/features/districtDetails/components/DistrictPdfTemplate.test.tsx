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

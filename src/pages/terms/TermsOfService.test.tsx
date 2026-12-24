import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import TermsOfService from './TermsOfService';

vi.mock('react-i18next', () => ({ useTranslation: () => ({
  t: (key: string, options?: { date?: string }) => options?.date ?? key, i18n: { language: 'en' },
}) }));
vi.mock('@shared/siteConfig', async original => ({ ...await original<object>(), PAYMENTS_ENABLED: true, LEGAL_VERSION: '2025-06-20' }));
vi.mock('@/shared/seo/SeoMeta', () => ({ default: () => null }));

afterEach(() => vi.unstubAllEnvs());

it('shows the same update date in every time zone', () => {
  vi.stubEnv('TZ', 'America/New_York');
  expect(new Date('2025-06-20').getDate()).toBe(19);
  render(<MemoryRouter><TermsOfService /></MemoryRouter>);
  expect(screen.getByText('June 20, 2025')).toBeInTheDocument();
});

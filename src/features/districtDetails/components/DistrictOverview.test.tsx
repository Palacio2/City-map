import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { readScores } from '@/shared/utils/districtScores';
import type { DistrictView } from '../types';
import { DistrictOverview } from './DistrictOverview';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'uk' } }) }));

const district = (details: unknown) => ({
  id: 'd', country: 'Polska', updated_at: null, scores: readScores(details),
  filterData: { education: { key: 'education', rating: 5.9, icon: '', fields: { schools_count: { key: 'schools_count', value: 12, type: 'number' } } } },
}) as unknown as TransformedDistrict;
const details = { kids: { score: 5.9, facts: { school: 67 } } };

const Overview = ({ details: scores, category = null }: { details: unknown; category?: string | null }) => {
  const [view, setView] = useState<DistrictView>('scores');
  return <DistrictOverview district={district(scores)} selectedCategory={category} view={view} onViewChange={setView} />;
};

it('switches between the scores and the figures', () => {
  render(<Overview details={details} />);
  expect(screen.getByText('district.scores.names.kids')).toBeTruthy();
  expect(screen.queryByText('12')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'district.views.figures' }));
  expect(screen.getByText('12')).toBeTruthy();
  expect(screen.queryByText('district.scores.names.kids')).toBeNull();
  expect(screen.getByText('5.9')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'district.views.figures' }).getAttribute('aria-pressed')).toBe('true');
});

it.each([['a district without new scores', null, null], ['one opened category', details, 'education']])('%s shows only the figures', (_name, scores, category) => {
  render(<Overview details={scores} category={category} />);
  expect(screen.getByText('12')).toBeTruthy();
  expect(screen.queryByRole('button')).toBeNull();
});

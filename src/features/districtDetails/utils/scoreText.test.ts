import type { TFunction } from 'i18next';
import { expect, it } from 'vitest';
import { explainScore } from './scoreText';

const t = ((key: string, values?: Record<string, number>) => `${key}${values?.year ? `:${values.year}` : ''}`) as unknown as TFunction;
const quiet = (facts: Record<string, number>) => explainScore({ key: 'quiet', score: 6, place: null, of: null, facts }, t, String);

it('names the year of the noise map only when it is known', () => {
  expect(quiet({ quiet: 40, loud: 10, year: 2017 })).toContain('district.scores.why.quiet_year:2017');
  expect(quiet({ quiet: 40, loud: 10 })).toBe('district.scores.why.quiet');
});

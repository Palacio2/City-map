import { expect, it } from 'vitest';
import { matchesDistrictFilters } from '../../../supabase/functions/_shared/districtSearch';
import { getCrimeRisk } from '@shared/planRules';

it('labels a crime level the way the search filter treats it', () => {
  for (let value = 0; value <= 10; value += 0.5) {
    const filter = [{ key: 'crime_level', value: getCrimeRisk(value), numeric: false, max: false }];
    expect(matchesDistrictFilters({ crime_level: value }, filter)).toBe(true);
  }
});

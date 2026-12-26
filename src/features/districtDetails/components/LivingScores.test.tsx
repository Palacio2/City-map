import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { readScores } from '@/shared/utils/districtScores';
import { LivingScores } from './LivingScores';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'uk' } }) }));

it('says that there is not enough data instead of a score, and still names the known price', () => {
  render(<LivingScores country="Polska" scores={readScores({
    transport: { score: 4, place: 26, of: 29, facts: { stop: 68 } },
    price: { score: null, facts: { house: 435500, houseTypical: 730000, houseCount: 6 } },
  })} />);
  const [transport, price] = screen.getAllByRole('listitem');
  expect(transport.textContent).toContain('4.0');
  expect(transport.textContent).toContain('district.scores.place');
  expect(price.textContent).toContain('district.scores.not_enough_data');
  expect(price.textContent).toContain('district.scores.why.house district.scores.why.few_houses');
  expect(price.textContent).not.toMatch(/why\.(rent|sale)|scores\.place/);
});

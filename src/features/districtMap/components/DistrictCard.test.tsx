import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { DistrictCard } from './DistrictCard';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string | string[]) => Array.isArray(key) ? key.at(-1) : key }) }));
vi.mock('react-icons/fa', async (importOriginal) => ({
  ...await importOriginal<typeof import('react-icons/fa')>(),
  FaCoins: () => <i data-testid="coins" />,
}));

const category = (key: string, rating: number) => ({ key, rating, icon: '', fields: {} });
const makeDistrict = (...categories: ReturnType<typeof category>[]) => ({
  id: '1', name: 'Obolon', updated_at: null,
  filterData: { general: {}, ...Object.fromEntries(categories.map(item => [item.key, item])) },
}) as unknown as TransformedDistrict;

it('ignores missing ratings in the average score and in the top features', () => {
  render(<DistrictCard district={makeDistrict(category('transport', 8), category('sports', 0))} onClick={vi.fn()} />);
  expect(screen.getAllByText('8.0')).toHaveLength(2);
  expect(screen.queryByText('0.0')).toBeNull();
});

it('uses the coins icon, not the ecology one, for economics', () => {
  render(<DistrictCard district={makeDistrict(category('economics', 7))} onClick={vi.fn()} />);
  expect(screen.getByTestId('coins')).toBeInTheDocument();
});

it('leaves the remove button of a personal list to itself', () => {
  const onClick = vi.fn();
  const onRemove = vi.fn();
  const district = makeDistrict(category('transport', 8));
  const { rerender } = render(<DistrictCard district={district} onClick={onClick} onRemove={onRemove} />);
  const remove = screen.getByTitle('favorites.actions.remove');
  // fireEvent returns false when the default action (the button click) was prevented.
  expect(fireEvent.keyDown(remove, { key: 'Enter' })).toBe(true);
  fireEvent.click(remove);
  expect(onRemove).toHaveBeenCalledExactlyOnceWith('1');
  expect(onClick).not.toHaveBeenCalled();
  rerender(<DistrictCard district={district} onClick={onClick} />);
  expect(screen.queryByTitle('favorites.actions.remove')).toBeNull();
});

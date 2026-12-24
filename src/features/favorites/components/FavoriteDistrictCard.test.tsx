import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { FavoriteDistrictCard } from './FavoriteDistrictCard';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }) }));

it('leaves keys pressed on the remove button to that button', () => {
  const onClick = vi.fn();
  const district = { id: 'a', name: 'District', filterData: { general: {} } } as unknown as TransformedDistrict;
  render(<FavoriteDistrictCard district={district} onClick={onClick} onCategoryClick={vi.fn()} onRemove={vi.fn()} />);
  // fireEvent returns false when the default action (the button click) was prevented.
  expect(fireEvent.keyDown(screen.getByTitle('favorites.actions.remove'), { key: 'Enter' })).toBe(true);
  expect(onClick).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole('button', { name: /District/ }), { key: 'Enter' });
  expect(onClick).toHaveBeenCalledExactlyOnceWith(district);
});

it('leaves a category without data out of the average, like the card on the map', () => {
  const district = { id: 'a', name: 'District', filterData: { general: {},
    medicine: { key: 'medicine', icon: '', rating: 8, fields: {} }, sports: { key: 'sports', icon: '', rating: 0, fields: {} },
  } } as unknown as TransformedDistrict;
  render(<FavoriteDistrictCard district={district} onClick={vi.fn()} onCategoryClick={vi.fn()} onRemove={vi.fn()} />);
  expect(screen.getAllByText('8.0')).toHaveLength(2);
  expect(screen.queryByText('4.0')).toBeNull();
  expect(screen.queryByText('0.0')).toBeNull();
  expect(screen.getByText('—')).toBeInTheDocument();
});

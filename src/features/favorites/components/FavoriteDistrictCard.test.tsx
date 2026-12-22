import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TransformedDistrict } from '@/shared/utils/dataTransformers';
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

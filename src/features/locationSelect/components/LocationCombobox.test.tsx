import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, expect, it, vi } from 'vitest';
import { LocationCombobox } from './LocationCombobox';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });

const options = [
  { value: 'Kraków', label: 'Kraków' }, { value: 'Łódź', label: 'Łódź', disabled: true }, { value: 'Warszawa', label: 'Warszawa' },
];
const Field = () => {
  const [value, setValue] = useState('');
  return <LocationCombobox id="city" label="City" placeholder="" options={options} value={value} onChange={setValue} />;
};
const press = (...keys: string[]) => keys.forEach(key => fireEvent.keyDown(screen.getByRole('combobox'), { key }));
const active = () => document.getElementById(screen.getByRole('combobox').getAttribute('aria-activedescendant') ?? '');

it('is chosen from the keyboard alone and tells which option is active', () => {
  render(<Field />);
  const input = screen.getByLabelText('City');
  fireEvent.focus(input);
  expect(input).toHaveAttribute('aria-expanded', 'true');
  press('ArrowUp');
  expect(active()).toHaveTextContent('Warszawa');
  press('ArrowDown');
  expect(active()).toHaveTextContent('Kraków');
  press('Enter');
  expect(input).toHaveValue('Kraków');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('finds a name typed without diacritics but does not choose an unavailable one', () => {
  render(<Field />);
  const input = screen.getByRole('combobox');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: 'krakow' } });
  expect(screen.getAllByRole('option')).toHaveLength(1);
  fireEvent.change(input, { target: { value: 'ódź' } });
  press('ArrowDown', 'Enter');
  expect(screen.getByRole('option')).toHaveAttribute('aria-disabled', 'true');
  press('Escape');
  expect(input).toHaveValue('');
  press('ArrowDown');
  expect(screen.getAllByRole('option')).toHaveLength(3);
});

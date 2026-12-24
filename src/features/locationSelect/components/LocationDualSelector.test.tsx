import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { LocationDualSelector } from './LocationDualSelector';
import type { SelectOption } from '../types';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string, options?: { count?: number }) => options?.count === undefined ? key : `${key} ${options.count}` }) }));
const scrollIntoView = vi.fn();
beforeEach(() => { scrollIntoView.mockClear(); Element.prototype.scrollIntoView = scrollIntoView; });

const COUNTRIES: SelectOption[] = [{ value: 'Poland', label: 'Poland' }, { value: 'Ukraine', label: 'Ukraine' }];
const CITIES: SelectOption[] = [{ value: 'Kraków', label: 'Kraków' }, { value: 'Łódź', label: 'Łódź', disabled: true }];

function Form({ countries = COUNTRIES, isCountriesError = false }) {
  const [country, setCountry] = useState('');
  return <LocationDualSelector countryOptions={countries} cityOptions={CITIES} selectedCountry={country} selectedCity=""
    onCountryChange={setCountry} onCityChange={vi.fn()} onSubmit={vi.fn()} isLoadingCountries={false} isLoadingCities={false}
    isCountriesError={isCountriesError} isCitiesError={false} />;
}
const countryInput = () => screen.getByLabelText('stats.labels.country');

it('exposes and scrolls to the option highlighted from the keyboard', () => {
  render(<Form />);
  fireEvent.focus(countryInput());
  fireEvent.keyDown(countryInput(), { key: 'ArrowDown' });
  const option = screen.getByRole('option', { name: 'Poland' });
  expect(countryInput()).toHaveAttribute('aria-activedescendant', option.id);
  expect(countryInput()).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  expect(scrollIntoView).toHaveBeenCalled();
});

it('closes the list when Tab moves on, so it does not cover the next field', () => {
  render(<Form />);
  fireEvent.focus(countryInput());
  expect(screen.getAllByRole('option')).toHaveLength(2);
  fireEvent.keyDown(countryInput(), { key: 'Tab' });
  expect(screen.queryAllByRole('option')).toHaveLength(0);
});

it('reopens with a click after a keyboard selection leaves the field focused', () => {
  render(<Form />);
  fireEvent.focus(countryInput());
  fireEvent.keyDown(countryInput(), { key: 'ArrowDown' });
  fireEvent.keyDown(countryInput(), { key: 'Enter' });
  expect(countryInput()).toHaveValue('Poland');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  fireEvent.click(countryInput());
  expect(screen.getAllByRole('option')).toHaveLength(2);
});

it('counts only the cities that can be chosen', () => {
  render(<Form />);
  fireEvent.focus(countryInput());
  fireEvent.click(screen.getByText('Poland'));
  expect(screen.getByText('city.available_total 1')).toBeInTheDocument();
});

it('reports a failed load instead of claiming there are no countries', () => {
  render(<Form countries={[]} isCountriesError />);
  fireEvent.focus(countryInput());
  expect(screen.getByText('stats.errors.load_failed')).toBeInTheDocument();
  expect(screen.queryByText('select.no_results')).not.toBeInTheDocument();
});

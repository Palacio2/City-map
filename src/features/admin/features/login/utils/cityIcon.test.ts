import { expect, it } from 'vitest';
import { createCityIcon } from './cityIcon';

it('shows a city name from the database as text, not as HTML', () => {
  const element = createCityIcon('<img src=x onerror=alert(1)>', true).createIcon();
  expect(element.querySelector('img')).toBeNull();
  expect(element.textContent).toContain('<img src=x onerror=alert(1)>');
});

import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { DistrictMosaic } from './DistrictMosaic';

it.each(['Bieńczyce', 'Bronowice', 'Czyżyny', 'Dębniki', 'Stare Miasto', 'Krowodrza', 'Koszutka', 'Fordon'])('the picture of %s stays inside the drawn city', name => {
  const { container } = render(<DistrictMosaic seed={name} />);
  const [x, y, width, height] = container.querySelector('svg')!.getAttribute('viewBox')!.split(' ').map(Number);
  expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
  expect(x + width).toBeLessThanOrEqual(1200);
  expect(y + height).toBeLessThanOrEqual(800);
});

import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LocationCard } from './LocationCard';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it('shows the shape of the city, or its first letter until there is one', () => {
  const city = { id: '1', city: 'Płock', country: 'Polska' };
  const { container, rerender } = render(<LocationCard item={{ ...city, outline: 'M0 0L48 0L48 48Z' }} onClick={vi.fn()} onReach={vi.fn()} />);
  expect(container.querySelector('path[d="M0 0L48 0L48 48Z"]')).not.toBeNull();
  expect(screen.queryByText('P')).toBeNull();
  rerender(<LocationCard item={city} onClick={vi.fn()} onReach={vi.fn()} />);
  expect(screen.getByText('P')).toBeInTheDocument();
});

import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it('opens a page by its number and marks the current one', () => {
  const onPageChange = vi.fn();
  render(<Pagination currentPage={1} totalPages={3} onPageChange={onPageChange} />);
  expect(screen.getByText('1')).toHaveAttribute('aria-current', 'page');
  expect(screen.getByLabelText('billing.actions.prev')).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: '3' }));
  fireEvent.click(screen.getByLabelText('billing.actions.next'));
  expect(onPageChange.mock.calls).toEqual([[3], [2]]);
});

it('shortens a long list around the current page', () => {
  const { container } = render(<Pagination currentPage={5} totalPages={9} onPageChange={vi.fn()} />);
  expect(container.textContent).toBe('1…456…9');
});

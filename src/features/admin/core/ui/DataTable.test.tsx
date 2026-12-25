import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import DataTable from './DataTable';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it('names every value for the phone cards and leaves the buttons of a row without a name', () => {
  render(<DataTable
    columns={[{ header: 'City', accessor: 'city' }, { header: '', render: () => <button>Delete</button> }]}
    data={[{ id: '1', city: 'Kraków' }]}
    emptyMessage="empty"
  />);
  expect(screen.getByText('Kraków').closest('td')).toHaveAttribute('data-label', 'City');
  expect(screen.getByRole('button', { name: 'Delete' }).closest('td')).not.toHaveAttribute('data-label');
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { updatePassword } from '../api/profileApi';
import { PasswordChangeModal } from './PasswordChangeModal';

vi.mock('../api/profileApi', () => ({ updatePassword: vi.fn() }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

beforeEach(() => { vi.useFakeTimers(); vi.mocked(updatePassword).mockResolvedValue(undefined); });
afterEach(() => vi.useRealTimers());

const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const field = () => screen.getByLabelText('profile.password_page.new_pass');

function setup() {
  const onClose = vi.fn();
  const client = new QueryClient();
  const ui = (isOpen: boolean) => (
    <QueryClientProvider client={client}><PasswordChangeModal isOpen={isOpen} onClose={onClose} /></QueryClientProvider>
  );
  const { rerender } = render(ui(true));
  return { onClose, setOpen: (isOpen: boolean) => rerender(ui(isOpen)) };
}

async function submit() {
  fireEvent.change(field(), { target: { value: 'Goodpass1!' } });
  fireEvent.change(screen.getByLabelText('profile.password_page.confirm_pass'), { target: { value: 'Goodpass1!' } });
  fireEvent.click(screen.getByRole('button', { name: 'profile.actions.change_password' }));
  await wait(50);
}

it('closes itself once after a successful change', async () => {
  const { onClose } = setup();
  await submit();
  expect(screen.getByRole('alert')).toHaveTextContent('profile.password_page.success');
  await wait(2000);
  expect(onClose).toHaveBeenCalledOnce();
});

it('stays closed when dismissed before the automatic close, and reopens clean', async () => {
  const { onClose, setOpen } = setup();
  await submit();
  fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
  await wait(400);
  setOpen(false);
  await wait(1200);
  expect(screen.queryByLabelText('profile.password_page.new_pass')).toBeNull();
  setOpen(true);
  expect(screen.queryByRole('alert')).toBeNull();
  await wait(3000);
  expect(onClose).toHaveBeenCalledOnce();
});

it('does not keep typed passwords after it is closed', async () => {
  const { setOpen } = setup();
  fireEvent.change(field(), { target: { value: 'Secret1!' } });
  setOpen(false);
  setOpen(true);
  expect(field()).toHaveValue('');
});

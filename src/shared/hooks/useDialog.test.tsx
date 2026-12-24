import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useDialog } from './useDialog';

function Window({ name, isOpen, onClose, closeOnEscape }: { name: string; isOpen: boolean; onClose: () => void; closeOnEscape?: boolean }) {
  const ref = useDialog<HTMLDivElement>(isOpen, onClose, { closeOnEscape });
  return isOpen ? <div ref={ref} role="dialog" aria-label={name}><button>{name} first</button><button disabled>off</button><button>{name} last</button></div> : null;
}
const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement ?? window, { key: 'Tab', shiftKey });
afterEach(cleanup);

it('takes the focus, keeps Tab inside and returns the focus to the opener', () => {
  const view = (isOpen: boolean) => <><button>opener</button><Window name="A" isOpen={isOpen} onClose={vi.fn()} /></>;
  const { rerender } = render(view(false));
  screen.getByText('opener').focus();
  rerender(view(true));
  expect(screen.getByRole('dialog')).toHaveFocus();
  tab(true);
  expect(screen.getByText('A last')).toHaveFocus();
  tab();
  expect(screen.getByText('A first')).toHaveFocus();
  screen.getByText('opener').focus();
  tab();
  expect(screen.getByText('A first')).toHaveFocus();
  rerender(view(false));
  expect(screen.getByText('opener')).toHaveFocus();
});

it('closes only the top window on Escape and respects a window that waits for an answer', () => {
  const [lower, upper] = [vi.fn(), vi.fn()];
  const view = (upperOpen: boolean, closeOnEscape: boolean) => <>
    <Window name="Upper" isOpen={upperOpen} onClose={upper} closeOnEscape={closeOnEscape} />
    <Window name="Lower" isOpen onClose={lower} />
  </>;
  const { rerender } = render(view(false, false));
  rerender(view(true, false));
  fireEvent.keyDown(window, { key: 'Escape' });
  expect([upper, lower].map(close => close.mock.calls.length)).toEqual([0, 0]);
  rerender(view(true, true));
  fireEvent.keyDown(window, { key: 'Escape' });
  expect([upper, lower].map(close => close.mock.calls.length)).toEqual([1, 0]);
  rerender(view(false, true));
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(lower).toHaveBeenCalledTimes(1);
});

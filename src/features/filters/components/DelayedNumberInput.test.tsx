import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DelayedNumberInput } from './DelayedNumberInput';

const onCommit = vi.fn();
const Field = () => {
  const [value, setValue] = useState('');
  return <><DelayedNumberInput value={value} onCommit={next => { onCommit(next); setValue(next); }} /><button onClick={() => setValue('')}>clear</button></>;
};
const type = (...values: string[]) => values.forEach(value => fireEvent.change(screen.getByRole('spinbutton'), { target: { value } }));

beforeEach(() => { vi.useFakeTimers(); onCommit.mockReset(); });
afterEach(() => vi.useRealTimers());

it('reports a number typed digit by digit once', () => {
  render(<Field />);
  type('1', '15', '150', '1500');
  expect(screen.getByRole('spinbutton')).toHaveValue(1500);
  expect(onCommit).not.toHaveBeenCalled();
  act(() => { vi.advanceTimersByTime(400); });
  expect(onCommit).toHaveBeenCalledExactlyOnceWith('1500');
  fireEvent.click(screen.getByText('clear'));
  expect(screen.getByRole('spinbutton')).toHaveValue(null);
});

it('does not lose a number when the field is left before the pause ends', () => {
  render(<Field />);
  type('9');
  fireEvent.blur(screen.getByRole('spinbutton'));
  act(() => { vi.advanceTimersByTime(1000); });
  expect(onCommit).toHaveBeenCalledExactlyOnceWith('9');
});

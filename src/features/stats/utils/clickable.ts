import type { KeyboardEvent } from 'react';

/** Gives a clickable card the keyboard behaviour of a button. */
export const clickableProps = (onActivate: () => void) => ({
  role: 'button',
  tabIndex: 0,
  onClick: onActivate,
  onKeyDown: (e: KeyboardEvent) => {
    // Keys pressed on a nested button belong to that button.
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    onActivate();
  },
});

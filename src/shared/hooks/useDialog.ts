import { useEffect, useRef } from 'react';
import { useBodyScrollLock } from './useBodyScrollLock';

interface DialogOptions {
  /** False: the window waits for an answer, Escape does not close it. */
  readonly closeOnEscape?: boolean;
  /** False: the page behind stays usable. */
  readonly modal?: boolean;
}

const FOCUSABLE = 'a[href],button:enabled,input:enabled,select:enabled,textarea:enabled,[tabindex]';
const openDialogs: symbol[] = [];

const focusableIn = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>(FOCUSABLE)]
  .filter(element => element.tabIndex >= 0 && (element.checkVisibility?.({ visibilityProperty: true }) ?? true));

/**
 * Keyboard behaviour of a window: takes the focus, keeps Tab inside, closes only the top window on Escape
 * and returns the focus to the button that opened it. Attach the ref to the element with role="dialog".
 */
export function useDialog<T extends HTMLElement>(
  isOpen: boolean, onClose: () => void, { closeOnEscape = true, modal = true }: DialogOptions = {},
) {
  const ref = useRef<T>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = closeOnEscape ? onClose : () => undefined; }, [onClose, closeOnEscape]);
  useBodyScrollLock(isOpen && modal);

  useEffect(() => {
    if (!isOpen) return;
    const id = Symbol('dialog');
    openDialogs.push(id);
    const container = ref.current;
    const opener = document.activeElement;
    if (container && !container.contains(opener)) {
      if (!container.hasAttribute('tabindex')) container.tabIndex = -1;
      container.style.outline = 'none';
      container.focus({ preventScroll: true });
    }

    const handleKey = (event: KeyboardEvent) => {
      if (openDialogs.at(-1) !== id) return;
      if (event.key === 'Escape') {
        // React may unmount this window before the next listener runs, making the one below the top.
        event.stopImmediatePropagation();
        close.current();
        return;
      }
      if (event.key !== 'Tab' || !modal || !container) return;
      const items = focusableIn(container);
      const active = document.activeElement;
      const edge = event.shiftKey ? items[0] : items.at(-1);
      if (items.length > 0 && active !== edge && active !== container && container.contains(active)) return;
      if (active === container && !event.shiftKey && items.length > 0) return;
      event.preventDefault();
      (event.shiftKey ? items.at(-1) : items[0])?.focus();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      openDialogs.splice(openDialogs.indexOf(id), 1);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen, modal]);

  return ref;
}

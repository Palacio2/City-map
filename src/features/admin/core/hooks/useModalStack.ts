import { useEffect, useRef } from 'react';

const openModals: symbol[] = [];

/** Locks page scroll while any modal is open and lets Escape close only the top one. */
export function useModalStack(isOpen: boolean, onClose: () => void, disableEscClose: boolean) {
    const id = useRef(Symbol('modal')).current;

    useEffect(() => {
        if (!isOpen) return;
        openModals.push(id);
        document.body.style.overflow = 'hidden';
        return () => {
            openModals.splice(openModals.indexOf(id), 1);
            if (openModals.length === 0) document.body.style.overflow = 'unset';
        };
    }, [isOpen, id]);

    useEffect(() => {
        if (!isOpen) return;
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key !== 'Escape' || openModals.at(-1) !== id) return;
            // React may unmount this modal before the next listener runs, making the one below the top.
            e.stopImmediatePropagation();
            if (!disableEscClose) onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose, disableEscClose, id]);
}

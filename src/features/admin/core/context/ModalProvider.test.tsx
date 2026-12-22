import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ModalContextType } from '../types/ui.types';
import { ModalProvider } from './ModalProvider';
import { useModals } from './useModals';

vi.mock('react-i18next', () => {
    const t = (key: string) => key;
    return { useTranslation: () => ({ t }) };
});

let modals: ModalContextType;
function Consumer() {
    modals = useModals();
    return null;
}
const mount = () => render(<ModalProvider><Consumer /></ModalProvider>);
/** Lets the confirmed action settle, then waits longer than the closing animation. */
const settle = async () => {
    await act(async () => {});
    await act(() => new Promise<void>(resolve => { setTimeout(resolve, 200); }));
};

describe('ModalProvider', () => {
    afterEach(cleanup);

    it('keeps a second confirmation open when it is requested by the first one', async () => {
        mount();
        act(() => modals.showConfirm('First', 'first message', () => modals.showConfirm('Second', 'second message', () => {})));
        fireEvent.click(screen.getByText('common.confirm'));
        await settle();
        expect(screen.getByText('second message')).toBeInTheDocument();
    });

    it('tells the user why the confirmed action failed and allows a retry', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mount();
        act(() => modals.showConfirm('Delete', 'sure?', () => Promise.reject(new Error('Server is down'))));
        fireEvent.click(screen.getByText('common.confirm'));
        expect(await screen.findByText('Server is down')).toBeInTheDocument();
        expect(screen.getByText('common.confirm')).toBeEnabled();
    });

    it('closes after the confirmed action succeeds', async () => {
        const onConfirm = vi.fn();
        mount();
        act(() => modals.showConfirm('Delete', 'sure?', onConfirm));
        fireEvent.click(screen.getByText('common.confirm'));
        await settle();
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(screen.queryByText('sure?')).not.toBeInTheDocument();
    });
});

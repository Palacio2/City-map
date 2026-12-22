import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BaseModal from './BaseModal';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

describe('BaseModal', () => {
    afterEach(cleanup);

    it('closes only the top modal on Escape', () => {
        const closeForm = vi.fn();
        const closeAlert = vi.fn();
        const view = (alertOpen: boolean) => (
            <>
                <BaseModal isOpen={alertOpen} onClose={closeAlert} title="Alert" />
                <BaseModal isOpen onClose={closeForm} title="Form" />
            </>
        );
        const { rerender } = render(view(false));
        rerender(view(true));

        fireEvent.keyDown(window, { key: 'Escape' });
        expect(closeAlert).toHaveBeenCalledOnce();
        expect(closeForm).not.toHaveBeenCalled();

        rerender(view(false));
        expect(document.body.style.overflow).toBe('hidden');
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(closeForm).toHaveBeenCalledOnce();
    });

    it('names the dialog by its title', () => {
        render(<BaseModal isOpen onClose={() => {}} title="Edit field" />);
        expect(screen.getByRole('dialog', { name: 'Edit field' })).toBeInTheDocument();
    });
});

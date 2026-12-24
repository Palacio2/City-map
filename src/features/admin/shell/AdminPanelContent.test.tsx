import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminPanelContent } from './AdminPanelContent';

const state = vi.hoisted(() => ({ admin: null as object | null }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('@/features/admin/core/context/useAdmin', () => ({
    useAdmin: () => ({ currentAdmin: state.admin, loadingAdmin: false, adminLogout: vi.fn(), adminLogin: vi.fn() }),
}));
vi.mock('@/features/admin/core/hooks/useDBTranslations', () => ({ useDBTranslations: () => {} }));
vi.mock('@/features/admin/features/login/components/LoginTab', () => ({ default: () => <p>login</p> }));
vi.mock('./ActiveTab', () => ({
    ActiveTab: ({ tab }: { tab: string }) => {
        if (tab === 'dashboard') throw new Error('boom');
        return <p>content of {tab}</p>;
    },
}));

describe('AdminPanelContent', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        state.admin = { id: '1', email: 'a@b.c', role: 'admin', cities: [], allowed_tabs: ['dashboard', 'ai'] };
    });
    afterEach(() => { cleanup(); vi.restoreAllMocks(); });

    it('opens another tab after one has crashed', () => {
        render(<AdminPanelContent />);
        expect(screen.getByText('common.error')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'admin_panel.tabs.ai' }));
        expect(screen.getByText('content of ai')).toBeInTheDocument();
    });

    it('lets long tabs grow so that they scroll, and keeps the map at the height of the screen', () => {
        state.admin = { id: '1', email: 'a@b.c', role: 'admin', cities: [], allowed_tabs: ['ai', 'map'] };
        localStorage.setItem('admin_active_tab', 'ai');
        render(<AdminPanelContent />);
        const wrapperOf = (tab: string) => screen.getByText(`content of ${tab}`).closest('.flex-col.w-full');
        expect(wrapperOf('ai')).toHaveClass('min-h-full');
        fireEvent.click(screen.getByRole('button', { name: 'admin_panel.tabs.map' }));
        expect(wrapperOf('map')).toHaveClass('h-full');
    });

    it('does not open a remembered tab without permission', () => {
        localStorage.setItem('admin_active_tab', 'users');
        render(<AdminPanelContent />);
        expect(screen.getByText('admin_panel.access_denied_title')).toBeInTheDocument();
        expect(screen.queryByText('content of users')).not.toBeInTheDocument();
    });

    it('shows the login screen without an admin', () => {
        state.admin = null;
        render(<AdminPanelContent />);
        expect(screen.getByText('login')).toBeInTheDocument();
    });
});

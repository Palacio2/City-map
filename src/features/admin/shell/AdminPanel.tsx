import { useTranslation } from 'react-i18next';
import { AdminProvider } from '@/features/admin/core/context/AdminProvider';
import { ModalProvider } from '@/features/admin/core/context/ModalProvider';
import { AdminPanelContent } from './AdminPanelContent';

export default function AdminPanel() {
    // Waits for the texts of the panel, which are not among the texts of the site.
    useTranslation(['db', 'admin']);

    return (
        <AdminProvider>
            <ModalProvider>
                <AdminPanelContent />
            </ModalProvider>
        </AdminProvider>
    );
}

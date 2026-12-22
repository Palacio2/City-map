import { AdminProvider } from '@/features/admin/core/context/AdminProvider';
import { ModalProvider } from '@/features/admin/core/context/ModalProvider';
import { AdminPanelContent } from './AdminPanelContent';

export default function AdminPanel() {
    return (
        <AdminProvider>
            <ModalProvider>
                <AdminPanelContent />
            </ModalProvider>
        </AdminProvider>
    );
}

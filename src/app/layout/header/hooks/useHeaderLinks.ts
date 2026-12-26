import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaHome, FaInfoCircle, FaEnvelope, FaUser, FaShieldAlt, FaCreditCard, FaGift } from 'react-icons/fa';
import type { User } from '@supabase/supabase-js';
import { ROUTES } from '@shared/routes';
import { isAdminRole } from '@shared/permissions';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';

/** Pages of the site for the row on wide screens and for the menu on phones. */
export function useHeaderLinks(user: User | null) {
  const { t } = useTranslation('db');
  const { pathname } = useLocation();

  const links = [
    { path: ROUTES.home, label: t('header.home'), icon: FaHome },
    { path: ROUTES.about, label: t('header.about'), icon: FaInfoCircle },
    { path: ROUTES.contacts, label: t('header.contacts'), icon: FaEnvelope },
    PAYMENTS_ENABLED
      ? { path: ROUTES.subscription, label: t('header.subscription'), icon: FaCreditCard }
      : { path: ROUTES.subscription, label: t('early_access.nav'), icon: FaGift },
    ...(user ? [{ path: ROUTES.profile, label: t('header.profile'), icon: FaUser }] : []),
    ...(isAdminRole(user?.app_metadata?.role)
      ? [{ path: ROUTES.admin, label: t('header.admin_panel'), icon: FaShieldAlt }]
      : []),
  ];
  return links.map(link => ({ ...link, isActive: pathname === link.path }));
}

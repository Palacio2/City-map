import type { TranslateFn } from '@/shared/types/i18n.types';
import { EdgeError } from '@/shared/api/edgeClient';

/** The server explains a refused value itself; refusals without a reason for the person get a translated text. */
export function adminErrorText(error: unknown, t: TranslateFn): string {
    const status = error instanceof EdgeError ? error.status : null;
    if (status === 401) return t('auth.errors.session_expired');
    if (status === 403) return t('admin.errors.forbidden');
    if (status === 429) return t('profile.errors.too_many_requests');
    if (status !== null && status >= 500) return t('admin.errors.server');
    if (error instanceof Error && /fetch|network/i.test(error.message)) return t('profile.errors.network_error');
    return error instanceof Error && error.message ? error.message : t('profile.errors.unknown_error');
}

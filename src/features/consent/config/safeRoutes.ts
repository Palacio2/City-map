import { ROUTES } from '@shared/routes';
/** Routes that stay readable before the user accepts data processing. */
export const SAFE_ROUTES: string[] = [ROUTES.terms, ROUTES.privacy, ROUTES.about, ROUTES.faq, ROUTES.contacts, ROUTES.paymentSuccess, ROUTES.login, ROUTES.forgotPassword, ROUTES.resetPassword, ROUTES.changePassword, ROUTES.authCallback];

import { z } from 'zod';
import { PERSON_NAME } from '@/shared/utils/personName';

// The same limit as at registration: otherwise a longer name could never be saved again.
const NAME_MAX = 50;

export const getProfileEditSchema = (t: (key: string) => string) => z.object({
  name: z.string()
    .trim()
    .min(1, t('profile.errors.name_required'))
    .max(NAME_MAX, t('auth.errors.name_long'))
    .regex(PERSON_NAME, t('auth.errors.name_invalid_chars')),
  email: z.string()
    .min(1, t('profile.errors.email_required'))
    .email(t('profile.errors.email_invalid')),
  phone: z.string().optional()
});

export const getChangePasswordSchema = (t: (key: string) => string) => z.object({
  newPassword: z.string()
    // The sign-in and registration fields accept only these characters, so any other
    // password (a space, a Cyrillic letter) would lock its owner out.
    .regex(/^[\x21-\x7E]*$/, t('auth.errors.password_weak'))
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, t('auth.errors.password_weak')),
  confirmPassword: z.string().min(1, t('auth.errors.required'))
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: t('auth.errors.password_mismatch'),
  path: ["confirmPassword"]
});

export type ProfileEditFormValues = z.infer<ReturnType<typeof getProfileEditSchema>>;
export type ChangePasswordFormValues = z.infer<ReturnType<typeof getChangePasswordSchema>>;

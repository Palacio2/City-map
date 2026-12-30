import { z } from 'zod/mini';
import { PERSON_NAME } from '@/shared/utils/personName';

const baseAuthSchema = (t: (k: string) => string) => ({
  email: z.string().check(z.minLength(1, t('auth.errors.required')), z.email(t('auth.errors.email_invalid'))),
  password: z.string().check(z.minLength(1, t('auth.errors.required')))
});

export const getLoginSchema = (t: (k: string) => string) => z.object({
  ...baseAuthSchema(t),
  rememberMe: z.optional(z.boolean()),
});

export const getRegisterSchema = (t: (k: string) => string) => z.object({
  name: z.string().check(
    z.trim(),
    z.minLength(2, t('auth.errors.name_short')),
    z.maxLength(50, t('auth.errors.name_long')),
    z.regex(PERSON_NAME, t('auth.errors.name_invalid_chars')),
  ),
  ...baseAuthSchema(t),
  password: z.string().check(
    z.regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/, t('auth.errors.password_weak')),
  ),
  confirmPassword: z.string().check(z.minLength(1, t('auth.errors.required')))
}).check(z.refine((d) => d.password === d.confirmPassword, {
  message: t('auth.errors.password_mismatch'),
  path: ["confirmPassword"]
}));

export const getForgotPasswordSchema = (t: (k: string) => string) => z.object({
  email: baseAuthSchema(t).email
});

export type LoginFormValues = z.infer<ReturnType<typeof getLoginSchema>>;
export type RegisterFormValues = z.infer<ReturnType<typeof getRegisterSchema>>;
export type ForgotPasswordFormValues = z.infer<ReturnType<typeof getForgotPasswordSchema>>;

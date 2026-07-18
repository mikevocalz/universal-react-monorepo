import { z } from 'zod';

/** §6: DOB captured at registration; under-18 requires guardian + consent. */

export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
});

export const passwordSignInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export const resetPasswordRequestSchema = z.object({
  email: z.email('Enter a valid email address'),
});

export const updatePasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Confirm your password'),
}).check((ctx) => {
  if (ctx.value.password !== ctx.value.confirmPassword) {
    ctx.issues.push({
      code: 'custom',
      message: 'Passwords must match',
      path: ['confirmPassword'],
      input: ctx.value.confirmPassword,
    });
  }
});

const guardianSchema = z.object({
  fullName: z.string().min(2, 'Guardian name is required'),
  email: z.email('Enter a valid guardian email'),
  phone: z.string().min(7).optional(),
  consentOnFile: z.literal(true, 'Guardian consent is required for members under 18'),
  mediaRelease: z.boolean(), // §6: gates public-site/media appearance
});

export const memberTypeSchema = z.enum(['alumn', 'staff', 'active_member', 'musician']);
export type MemberType = z.infer<typeof memberTypeSchema>;

export const registrationSchema = z
  .object({
    email: z.email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters').optional(),
    firstName: z.string().min(1, 'Enter your first name').optional(),
    lastName: z.string().min(1, 'Enter your last name').optional(),
    displayName: z.string().min(2, 'Enter your name').optional(),
    memberType: memberTypeSchema.optional(),
    voicePart: z.enum(['soprano', 'alto', 'tenor', 'bass']).optional(),
    dob: z.iso.date('Enter your date of birth (YYYY-MM-DD)'),
    guardian: guardianSchema.optional(),
  })
  .check((ctx) => {
    const hasDisplayName = Boolean(ctx.value.displayName?.trim());
    const hasStructuredName = Boolean(ctx.value.firstName?.trim() && ctx.value.lastName?.trim());
    if (!hasDisplayName && !hasStructuredName) {
      ctx.issues.push({
        code: 'custom',
        message: 'Enter your first and last name',
        path: ['firstName'],
        input: ctx.value.firstName,
      });
    }
    const age = (Date.now() - new Date(ctx.value.dob).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (age < 18 && !ctx.value.guardian) {
      ctx.issues.push({
        code: 'custom',
        message: 'Members under 18 need a guardian contact with consent on file.',
        path: ['guardian'],
        input: ctx.value.guardian,
      });
    }
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type PasswordSignInInput = z.infer<typeof passwordSignInSchema>;
export type ResetPasswordRequestInput = z.infer<typeof resetPasswordRequestSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export function isMinor(dob: string): boolean {
  return (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000) < 18;
}

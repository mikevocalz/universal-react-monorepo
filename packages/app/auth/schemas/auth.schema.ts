import { z } from 'zod';

/** §6: DOB captured at registration; under-18 requires guardian + consent. */

export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
});

const guardianSchema = z.object({
  fullName: z.string().min(2, 'Guardian name is required'),
  email: z.email('Enter a valid guardian email'),
  phone: z.string().min(7).optional(),
  consentOnFile: z.literal(true, 'Guardian consent is required for members under 18'),
  mediaRelease: z.boolean(), // §6: gates public-site/media appearance
});

export const registrationSchema = z
  .object({
    email: z.email('Enter a valid email address'),
    displayName: z.string().min(2, 'Enter your name'),
    voicePart: z.enum(['soprano', 'alto', 'tenor', 'bass']).optional(),
    dob: z.iso.date('Enter your date of birth (YYYY-MM-DD)'),
    guardian: guardianSchema.optional(),
  })
  .check((ctx) => {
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
export type RegistrationInput = z.infer<typeof registrationSchema>;
export function isMinor(dob: string): boolean {
  return (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000) < 18;
}

/**
 * §3.1: the ONLY code in the auth domain that touches @sos/supabase.
 * Email + magic-link (OTP) flows per PROMPT-6.
 */
import { getSupabase } from './client';
import type { RegistrationInput } from '../schemas/auth.schema';

export async function signInWithMagicLink(email: string, redirectTo?: string) {
  const { error } = await getSupabase().auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}

export async function registerWithEmail(input: RegistrationInput, redirectTo?: string) {
  const { error } = await getSupabase().auth.signInWithOtp({
    email: input.email,
    options: {
      emailRedirectTo: redirectTo,
      // §6: profile + minor-handling data rides auth metadata; the
      // post-confirm hook writes profiles/guardians rows (PROMPT-7 seed).
      data: {
        display_name: input.displayName,
        voice_part: input.voicePart,
        dob: input.dob,
        guardian: input.guardian ?? null,
      },
    },
  });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
}

export async function getSessionUser() {
  const { data, error } = await getSupabase().auth.getUser();
  if (error) return null;
  return data.user;
}

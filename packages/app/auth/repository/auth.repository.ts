/**
 * §3.1: the ONLY code in the auth domain that touches @sos/supabase.
 * Email/password and magic-link flows per PROMPT-6.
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

export async function signInWithPassword(email: string, password: string) {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
}

function registrationMetadata(input: RegistrationInput) {
  const displayName = input.displayName ?? [input.firstName, input.lastName].filter(Boolean).join(' ');
  return {
    display_name: displayName,
    first_name: input.firstName ?? null,
    last_name: input.lastName ?? null,
    member_type: input.memberType ?? null,
    voice_part: input.voicePart,
    dob: input.dob,
    guardian: input.guardian ?? null,
  };
}

export async function registerWithEmail(input: RegistrationInput, redirectTo?: string) {
  if (input.password) {
    const { error } = await getSupabase().auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: redirectTo,
        // §6: profile + minor-handling data rides auth metadata; the
        // post-confirm hook writes profiles/guardians rows (PROMPT-7 seed).
        data: registrationMetadata(input),
      },
    });
    if (error) throw error;
    return;
  }

  const { error } = await getSupabase().auth.signInWithOtp({
    email: input.email,
    options: {
      emailRedirectTo: redirectTo,
      // §6: profile + minor-handling data rides auth metadata; the
      // post-confirm hook writes profiles/guardians rows (PROMPT-7 seed).
      data: registrationMetadata(input),
    },
  });
  if (error) throw error;
}

export async function sendPasswordResetEmail(email: string, redirectTo?: string) {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await getSupabase().auth.updateUser({ password });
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

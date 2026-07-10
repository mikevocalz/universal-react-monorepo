import { createNativeClient, type AppSupabaseClient } from '@sos/supabase';

declare const process: { env: Record<string, string | undefined> };

let client: AppSupabaseClient | null = null;

export function getSupabase(): AppSupabaseClient {
  if (client) return client;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error('Supabase is not configured — set EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }
  // MMKV/AsyncStorage-backed session storage lands with PROMPT-8 state infra.
  client = createNativeClient({ url, anonKey });
  return client;
}

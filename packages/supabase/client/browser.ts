import { createBrowserClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

export type AppSupabaseClient = SupabaseClient<Database>;

/**
 * §6: this package can only ever construct ANON/AUTH clients — the service
 * role key has no entry point here, structurally. Service-role access lives
 * exclusively in trusted server code (apps/web server routes, supabase/functions).
 */
export interface PublicSupabaseConfig {
  url: string;
  anonKey: string;
}

/** Web browser client (cookie-based session via @supabase/ssr). */
export function createWebBrowserClient(config: PublicSupabaseConfig): SupabaseClient<Database> {
  return createBrowserClient<Database>(config.url, config.anonKey);
}

/** Native client (expo) — caller supplies AsyncStorage/MMKV-backed storage. */
export function createNativeClient(
  config: PublicSupabaseConfig,
  storage?: { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>; removeItem: (k: string) => Promise<void> },
): SupabaseClient<Database> {
  return createClient<Database>(config.url, config.anonKey, {
    auth: {
      storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

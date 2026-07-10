import { createServerClient as createSsrServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';
import type { PublicSupabaseConfig } from './browser';

/**
 * §4.1 runtime-agnostic server clients — the same repositories execute on
 * Vercel (Next RSC) and EAS Hosting (Expo server functions). Both stay
 * RLS-scoped with the USER'S token; never elevated credentials.
 */

/** Next server client — cookie adapter injected by the app (no next/headers import here). */
export function createWebServerClient(
  config: PublicSupabaseConfig,
  cookies: {
    getAll: () => { name: string; value: string }[];
    setAll: (cookies: { name: string; value: string; options?: object }[]) => void;
  },
): SupabaseClient<Database> {
  return createSsrServerClient<Database>(config.url, config.anonKey, { cookies });
}

/** Token-scoped server client (Expo server functions): per-request session token. */
export function createTokenServerClient(
  config: PublicSupabaseConfig,
  accessToken: string,
): SupabaseClient<Database> {
  return createClient<Database>(config.url, config.anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

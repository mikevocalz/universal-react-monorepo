'use client';
/** Web fork — web push arrives with a service worker (deferred); local
 *  reminder + token APIs are no-ops so shared code never branches. */
import type { AppSupabaseClient } from '@sos/supabase';

export async function registerPushToken(_client: AppSupabaseClient): Promise<string | null> {
  return null;
}
export function wireNotificationDeepLinks(_navigate: (path: string) => void): () => void {
  return () => undefined;
}
export async function scheduleEventReminder(): Promise<void> {
  return undefined;
}

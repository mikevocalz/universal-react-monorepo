// @sos/supabase — THE ONLY place Supabase is imported from (§3).
// Anon/auth clients only; service-role access is structurally impossible here (§6).
export { createWebBrowserClient, createNativeClient, type PublicSupabaseConfig } from './client/browser';
export type { Database } from './types/database';
export type { AppSupabaseClient } from './client/browser';
export { BUCKETS, createSignedUrl, type Bucket } from './storage';
export { channelName, subscribeToChannel } from './realtime';

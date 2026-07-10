import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

/** §6: private media = short-lived signed URLs only; never public paths. */
export const BUCKETS = {
  avatars: 'avatars',
  resources: 'resources',   // member-only sheet/audio/docs
  scores: 'scores',         // §11.1 license-protected — shortest TTL
} as const;
export type Bucket = (typeof BUCKETS)[keyof typeof BUCKETS];

const TTL_SECONDS: Record<Bucket, number> = {
  avatars: 60 * 60,
  resources: 60 * 15,
  scores: 60 * 5,
};

export async function createSignedUrl(
  client: SupabaseClient<Database>,
  bucket: Bucket,
  path: string,
): Promise<string> {
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(path, TTL_SECONDS[bucket]);
  if (error || !data?.signedUrl) {
    throw new Error(`signed URL failed for ${bucket}/${path}: ${error?.message ?? 'no url'}`);
  }
  return data.signedUrl;
}

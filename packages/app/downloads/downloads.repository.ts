/** §6: downloads are recorded (audit + re-validation surface) — the signed-URL
 *  request that precedes each download IS the access re-validation. */
import type { AppSupabaseClient } from '@sos/supabase';

export type DownloadEntityType =
  | 'resource_item' | 'document' | 'song_part' | 'media_item' | 'score_bundle';

export async function recordDownload(
  client: AppSupabaseClient,
  entityType: DownloadEntityType,
  entityId: string,
  deviceLabel?: string,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error } = await client.from('downloads').upsert({
    user_id: uid, entity_type: entityType, entity_id: entityId,
    downloaded_at: new Date().toISOString(), device_label: deviceLabel,
  } as never);
  if (error) throw error;
}

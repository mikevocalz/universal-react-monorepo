/** §3.1: the ONLY supabase-touching code in the media domain. Client injected.
 *  Binaries live on Bunny CDN (project decision); rows carry ids/paths. */
import type { AppSupabaseClient } from '@sos/supabase';
import type { MediaItem } from '../types';

function mapRow(r: Record<string, unknown>): MediaItem {
  return {
    id: String(r.id),
    kind: (r.kind as MediaItem['kind']) ?? 'video',
    title: String(r.title),
    description: (r.description as string | null) ?? undefined,
    path: (r.path as string | null) ?? undefined,
    bunnyVideoId: (r.bunny_video_id as string | null) ?? undefined,
    posterUri: (r.poster_path as string | null) ?? undefined,
    durationSeconds: (r.duration_seconds as number | null) ?? undefined,
    collection: (r.collection as string | null) ?? undefined,
    recordedAt: (r.recorded_at as string | null) ?? undefined,
    isPublic: Boolean(r.is_public),
    featured: Boolean(r.featured),
  };
}

export async function listMedia(client: AppSupabaseClient): Promise<MediaItem[]> {
  const { data, error } = await client
    .from('media_items')
    .select('id, kind, title, description, path, bunny_video_id, poster_path, duration_seconds, collection, recorded_at, is_public, featured')
    .order('recorded_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapRow);
}

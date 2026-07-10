/** §3.1: the ONLY supabase-touching code in the resources domain. */
import { createSignedUrl, BUCKETS, type AppSupabaseClient } from '@sos/supabase';
import type { ResourceFolder, ResourceItem } from '../types';

export async function listFolders(client: AppSupabaseClient): Promise<ResourceFolder[]> {
  const { data, error } = await client
    .from('resource_folders')
    .select('id, name, folder_type, parent_id, sort, resource_items(count)')
    .order('sort')
    .limit(200);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    name: String(r.name),
    folderType: (r.folder_type as string | null) ?? undefined,
    parentId: (r.parent_id as string | null) ?? undefined,
    itemCount: Number((r.resource_items as { count?: number }[] | null)?.[0]?.count ?? 0),
  }));
}

export async function listFolderItems(
  client: AppSupabaseClient,
  folderId: string,
): Promise<ResourceItem[]> {
  const { data, error } = await client
    .from('resource_items')
    .select('id, kind, title, file_type, size_bytes, song_id, media_item_id, url, path')
    .eq('folder_id', folderId)
    .order('title')
    .limit(500);
  if (error) throw error;
  return Promise.all(
    ((data ?? []) as Record<string, unknown>[]).map(async (r) => ({
      id: String(r.id),
      kind: (r.kind as ResourceItem['kind']) ?? 'file',
      title: String(r.title),
      fileType: (r.file_type as string | null) ?? undefined,
      sizeBytes: (r.size_bytes as number | null) ?? undefined,
      songId: (r.song_id as string | null) ?? undefined,
      mediaItemId: (r.media_item_id as string | null) ?? undefined,
      url: (r.url as string | null) ?? undefined,
      fileUrl: r.path
        ? await createSignedUrl(client, BUCKETS.resources, String(r.path)).catch(() => undefined)
        : undefined,
    })),
  );
}

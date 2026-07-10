/** §3.1 polymorphic favorites — the only supabase-touching code here. */
import type { AppSupabaseClient } from '@sos/supabase';

export type FavoriteEntityType =
  | 'resource_item' | 'document' | 'song' | 'media_item' | 'post' | 'event';

export async function toggleFavorite(
  client: AppSupabaseClient,
  entityType: FavoriteEntityType,
  entityId: string,
  favorited: boolean,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  if (favorited) {
    const { error } = await client.from('favorites').delete()
      .eq('user_id', uid).eq('entity_type', entityType).eq('entity_id', entityId);
    if (error) throw error;
  } else {
    const { error } = await client.from('favorites')
      .insert({ user_id: uid, entity_type: entityType, entity_id: entityId } as never);
    if (error) throw error;
  }
}

export async function listFavorites(
  client: AppSupabaseClient,
): Promise<{ entityType: FavoriteEntityType; entityId: string }[]> {
  const { data, error } = await client
    .from('favorites').select('entity_type, entity_id').limit(1000);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    entityType: r.entity_type as FavoriteEntityType,
    entityId: String(r.entity_id),
  }));
}

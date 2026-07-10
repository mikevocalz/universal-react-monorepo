/** §3.1: the ONLY supabase-touching code in the reactions domain. Client injected. */
import type { AppSupabaseClient } from '@sos/supabase';

export type ReactionEntityType =
  | 'post' | 'event' | 'song' | 'rehearsal' | 'media_item' | 'announcement' | 'document';

export async function toggleReaction(
  client: AppSupabaseClient,
  entityType: ReactionEntityType,
  entityId: string,
  reactionKey: string,
  reacted: boolean,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  if (reacted) {
    const { error } = await client.from('reactions').delete()
      .eq('entity_type', entityType).eq('entity_id', entityId)
      .eq('user_id', uid).eq('reaction_key', reactionKey);
    if (error) throw error;
  } else {
    const { error } = await client.from('reactions').insert({
      entity_type: entityType, entity_id: entityId, user_id: uid, reaction_key: reactionKey,
    } as never);
    if (error) throw error;
  }
}

/** §3.1: the ONLY supabase-touching code in the comments domain. Client injected. */
import type { AppSupabaseClient } from '@sos/supabase';
import type { CommentEntityType, CommentItem } from '../types';

const PAGE = 30;

export async function listComments(
  client: AppSupabaseClient,
  entityType: CommentEntityType,
  entityId: string,
  cursor?: string,
): Promise<{ items: CommentItem[]; nextCursor?: string }> {
  let q = client
    .from('comments')
    .select('id, author_id, body, created_at, parent_comment_id, profiles(display_name)')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .eq('moderation_status', 'visible')
    .order('created_at', { ascending: true })
    .limit(PAGE + 1);
  if (cursor) q = q.gt('created_at', cursor);
  const { data, error } = await q;
  if (error) throw error;
  const rows = (data ?? []) as Record<string, unknown>[];
  const items = rows.slice(0, PAGE).map((r) => ({
    id: String(r.id),
    authorId: String(r.author_id),
    authorName: String((r.profiles as { display_name?: string } | null)?.display_name ?? 'Member'),
    body: String(r.body),
    createdAt: String(r.created_at),
    parentCommentId: (r.parent_comment_id as string | null) ?? undefined,
  }));
  return {
    items,
    nextCursor: rows.length > PAGE ? items[items.length - 1]?.createdAt : undefined,
  };
}

export async function addComment(
  client: AppSupabaseClient,
  entityType: CommentEntityType,
  entityId: string,
  body: string,
  parentCommentId?: string,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error } = await client.from('comments').insert({
    entity_type: entityType,
    entity_id: entityId,
    author_id: uid,
    body,
    parent_comment_id: parentCommentId ?? null,
  } as never);
  if (error) throw error;
}

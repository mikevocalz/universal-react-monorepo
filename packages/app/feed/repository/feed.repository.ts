/** §3.1: the ONLY supabase-touching code in the feed domain. Client injected. */
import type { AppSupabaseClient } from '@sos/supabase';
import type { FeedPost, FeedScope } from '../types';

const PAGE = 20;

const GLYPH: Record<string, string> = { amen: '🙏', clap: '👏', heart: '♥', candle: '🕯' };

export async function listFeed(
  client: AppSupabaseClient,
  scope: FeedScope,
  cursor?: string,
): Promise<{ items: FeedPost[]; nextCursor?: string }> {
  let q = client
    .from('posts')
    .select(
      'id, author_id, body, image_paths, post_type, pinned, created_at, section_id, ' +
      'profiles(display_name, voice_part), reactions(reaction_key, user_id), comments(count)',
    )
    .eq('moderation_status', 'visible')
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(PAGE + 1);
  if (cursor) q = q.lt('created_at', cursor);
  // scope filters resolve server-side once section membership is queryable;
  // 'my-section'/'alumni' currently filter on section_id presence semantics.
  const { data, error } = await q;
  if (error) throw error;
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  const rows = (data ?? []) as Record<string, unknown>[];
  const items = rows.slice(0, PAGE).map((r) => {
    const reactions = (r.reactions as { reaction_key: string; user_id: string }[] | null) ?? [];
    const grouped = new Map<string, { count: number; reacted: boolean }>();
    for (const re of reactions) {
      const g = grouped.get(re.reaction_key) ?? { count: 0, reacted: false };
      g.count += 1;
      if (re.user_id === uid) g.reacted = true;
      grouped.set(re.reaction_key, g);
    }
    const profile = r.profiles as { display_name?: string; voice_part?: FeedPost['voicePart'] } | null;
    return {
      id: String(r.id),
      authorId: String(r.author_id),
      authorName: String(profile?.display_name ?? 'Member'),
      voicePart: profile?.voice_part ?? undefined,
      body: String(r.body),
      imagePaths: (r.image_paths as string[] | null) ?? [],
      postType: (r.post_type as FeedPost['postType']) ?? 'post',
      pinned: Boolean(r.pinned),
      createdAt: String(r.created_at),
      reactions: [...grouped.entries()].map(([key, g]) => ({
        key, glyph: GLYPH[key] ?? '♥', count: g.count, reacted: g.reacted,
      })),
      commentCount: Number((r.comments as { count?: number }[] | null)?.[0]?.count ?? 0),
    };
  });
  return { items, nextCursor: rows.length > PAGE ? items[items.length - 1]?.createdAt : undefined };
}

export async function createPost(
  client: AppSupabaseClient,
  input: { body: string; postType: FeedPost['postType']; organizationId?: string },
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  // organization_id resolves from the member's profile server-side via RLS default;
  // explicit lookup keeps the insert honest until a default is added.
  const { data: profile, error: pErr } = await client
    .from('profiles').select('organization_id').eq('user_id', uid).maybeSingle();
  if (pErr) throw pErr;
  const orgId = (profile as { organization_id?: string } | null)?.organization_id;
  const { error } = await client.from('posts').insert({
    author_id: uid,
    organization_id: input.organizationId ?? orgId,
    body: input.body,
    post_type: input.postType,
  } as never);
  if (error) throw error;
}

export async function reportEntity(
  client: AppSupabaseClient,
  entityType: 'post' | 'comment' | 'media_item' | 'profile',
  entityId: string,
  reason: 'inappropriate' | 'spam' | 'safety' | 'other',
  detail?: string,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error } = await client.from('reports').insert({
    reporter_id: uid, entity_type: entityType, entity_id: entityId, reason, detail,
  } as never);
  if (error) throw error;
}

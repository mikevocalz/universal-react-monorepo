/** §14: FTS via fn_global_search (SECURITY INVOKER — RLS filters every branch
 *  inside the query; results can never exceed the caller's permissions). */
import type { AppSupabaseClient } from '@sos/supabase';

export interface SearchResult {
  entityType: 'song' | 'event' | 'post' | 'document' | 'media_item' | 'announcement' | 'member';
  entityId: string;
  title: string;
  snippet: string;
  rank: number;
}

export async function globalSearch(client: AppSupabaseClient, q: string): Promise<SearchResult[]> {
  const { data, error } = await client.rpc('fn_global_search' as never, { q, max_results: 30 } as never);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    entityType: r.entity_type as SearchResult['entityType'],
    entityId: String(r.entity_id),
    title: String(r.title),
    snippet: String(r.snippet ?? ''),
    rank: Number(r.rank ?? 0),
  }));
}

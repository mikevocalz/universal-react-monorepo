/** §3.1/§11.1: the ONLY supabase-touching code in the scores domain.
 *  Clients read DERIVED artifacts through RLS (fn_can_access_score);
 *  raw score_files have no client policies at all. */
import type { AppSupabaseClient } from '@sos/supabase';
import type { MappingRule } from '@sos/score-engine';

export interface ScoreVersionSummary {
  id: string;
  status: 'processing' | 'mapping' | 'published' | 'failed';
  watermarkRequired: boolean;
  publishedAt?: string;
}

export async function listMappableVersions(client: AppSupabaseClient): Promise<ScoreVersionSummary[]> {
  const { data, error } = await client
    .from('score_versions')
    .select('id, status, watermark_required, published_at')
    .in('status', ['mapping', 'published'])
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    status: r.status as ScoreVersionSummary['status'],
    watermarkRequired: Boolean(r.watermark_required),
    publishedAt: (r.published_at as string | null) ?? undefined,
  }));
}

export async function saveMappingRules(
  client: AppSupabaseClient,
  scoreVersionId: string,
  rules: MappingRule[],
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error: delErr } = await client
    .from('part_mappings').delete().eq('score_version_id', scoreVersionId);
  if (delErr) throw delErr;
  const rows = rules.map((r, i) => ({
    score_version_id: scoreVersionId,
    staff_index: r.staff ?? i,
    voice_index: r.voice ?? null,
    mapped_to: r.target,
    mapped_by: uid,
  }));
  const { error } = await client.from('part_mappings').insert(rows as never);
  if (error) throw error;
}

/** §11.1: every score access is logged. */
export async function logScoreAccess(
  client: AppSupabaseClient,
  scoreVersionId: string,
  action: 'view' | 'download_bundle' | 'play_part',
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) return;
  await client.from('access_logs')
    .insert({ user_id: uid, score_version_id: scoreVersionId, action } as never);
}

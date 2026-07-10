/** §3.1: the ONLY supabase-touching code in the songs domain. Client injected.
 *  §6: audio/pdf paths resolve to SHORT-LIVED signed URLs at read time —
 *  re-request = re-validation; raw storage paths never reach the UI. */
import { createSignedUrl, BUCKETS, type AppSupabaseClient } from '@sos/supabase';
import type { SongDetail, SongPart, SongSummary } from '../types';

const PART_ORDER = ['soprano', 'alto', 'tenor', 'bass', 'piano', 'solo', 'accompaniment', 'full'];

export async function listSongs(client: AppSupabaseClient): Promise<SongSummary[]> {
  const { data, error } = await client
    .from('songs')
    .select('id, title, composer, song_key, tempo_bpm, duration_seconds, cover_art_path')
    .order('title')
    .limit(500);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    composer: (r.composer as string | null) ?? undefined,
    songKey: (r.song_key as string | null) ?? undefined,
    tempoBpm: (r.tempo_bpm as number | null) ?? undefined,
    durationSeconds: (r.duration_seconds as number | null) ?? undefined,
    coverUri: (r.cover_art_path as string | null) ?? undefined,
  }));
}

export async function getSongDetail(
  client: AppSupabaseClient,
  songId: string,
): Promise<SongDetail | null> {
  const { data, error } = await client
    .from('songs')
    .select(
      'id, title, composer, arranger, song_key, tempo_bpm, difficulty, duration_seconds, ' +
      'cover_art_path, lyrics, history_notes, ' +
      'song_versions(id, is_current, song_parts(id, part, audio_path, duration_seconds, sort), ' +
      'sheet_music(pdf_path, page_count))',
    )
    .eq('id', songId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as Record<string, unknown>;
  const versions = (row.song_versions as Record<string, unknown>[] | null) ?? [];
  const current = versions.find((v) => v.is_current) ?? versions[0];

  const rawParts = ((current?.song_parts as Record<string, unknown>[] | null) ?? [])
    .sort((a, b) => Number(a.sort ?? 0) - Number(b.sort ?? 0) ||
      PART_ORDER.indexOf(String(a.part)) - PART_ORDER.indexOf(String(b.part)));

  const parts: SongPart[] = await Promise.all(
    rawParts.map(async (p) => ({
      id: String(p.id),
      part: p.part as SongPart['part'],
      durationSeconds: (p.duration_seconds as number | null) ?? undefined,
      audioUrl: p.audio_path
        ? await createSignedUrl(client, BUCKETS.resources, String(p.audio_path)).catch(() => undefined)
        : undefined,
    })),
  );

  const sheet = ((current?.sheet_music as Record<string, unknown>[] | null) ?? [])[0];
  return {
    id: String(row.id),
    title: String(row.title),
    composer: (row.composer as string | null) ?? undefined,
    arranger: (row.arranger as string | null) ?? undefined,
    songKey: (row.song_key as string | null) ?? undefined,
    tempoBpm: (row.tempo_bpm as number | null) ?? undefined,
    difficulty: (row.difficulty as SongDetail['difficulty']) ?? undefined,
    durationSeconds: (row.duration_seconds as number | null) ?? undefined,
    coverUri: (row.cover_art_path as string | null) ?? undefined,
    lyrics: (row.lyrics as string | null) ?? undefined,
    historyNotes: (row.history_notes as string | null) ?? undefined,
    parts,
    sheetPdfUrl: sheet?.pdf_path
      ? await createSignedUrl(client, BUCKETS.resources, String(sheet.pdf_path)).catch(() => undefined)
      : undefined,
    sheetPageCount: (sheet?.page_count as number | null) ?? undefined,
  };
}

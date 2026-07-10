/** §14 directory — RLS enforces privacy (minors + directory_private rows are
 *  filtered by the profiles policies BEFORE this select returns; the client
 *  cannot override what it never receives — §6 non-overridable). */
import type { AppSupabaseClient } from '@sos/supabase';

export interface DirectoryMember {
  userId: string;
  displayName: string;
  voicePart?: 'soprano' | 'alto' | 'tenor' | 'bass';
  bio?: string;
  joinedAt?: string;
}

export async function listDirectory(client: AppSupabaseClient): Promise<DirectoryMember[]> {
  const { data, error } = await client
    .from('profiles')
    .select('user_id, display_name, voice_part, bio, joined_at')
    .order('display_name')
    .limit(500);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    userId: String(r.user_id),
    displayName: String(r.display_name),
    voicePart: (r.voice_part as DirectoryMember['voicePart']) ?? undefined,
    bio: (r.bio as string | null) ?? undefined,
    joinedAt: (r.joined_at as string | null) ?? undefined,
  }));
}

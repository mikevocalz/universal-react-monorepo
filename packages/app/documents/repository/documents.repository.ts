/** §3.1: the ONLY supabase-touching code in the documents domain. */
import { createSignedUrl, BUCKETS, type AppSupabaseClient } from '@sos/supabase';

export interface DocumentItem {
  id: string;
  title: string;
  category: 'bylaws' | 'minutes' | 'policies' | 'forms' | 'handbook' | 'other';
  sizeBytes?: number;
  updatedAt?: string;
  pdfUrl?: string;
}

export async function listDocuments(client: AppSupabaseClient): Promise<DocumentItem[]> {
  const { data, error } = await client
    .from('documents')
    .select('id, title, category, size_bytes, updated_at, pdf_path')
    .order('category')
    .order('title')
    .limit(300);
  if (error) throw error;
  return Promise.all(
    ((data ?? []) as Record<string, unknown>[]).map(async (r) => ({
      id: String(r.id),
      title: String(r.title),
      category: (r.category as DocumentItem['category']) ?? 'other',
      sizeBytes: (r.size_bytes as number | null) ?? undefined,
      updatedAt: (r.updated_at as string | null) ?? undefined,
      pdfUrl: r.pdf_path
        ? await createSignedUrl(client, BUCKETS.resources, String(r.pdf_path)).catch(() => undefined)
        : undefined,
    })),
  );
}

/**
 * §3.1: the ONLY code in the events domain that touches @sos/supabase.
 * Runtime-agnostic (§4.1): callers inject the client (browser, native, or a
 * token-scoped server client) so the same repository runs on every runtime.
 */
import type { AppSupabaseClient } from '@sos/supabase';
import type { EventSummary } from '../types/events.types';

export async function listUpcomingEvents(client: AppSupabaseClient): Promise<EventSummary[]> {
  const { data, error } = await client
    .from('events')
    .select('id, title, starts_at, venue, dress_code, rsvps(status)')
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true })
    .limit(50);
  if (error) throw error;
  // Placeholder Database types → rows are untyped until `gen types` runs at provisioning.
  const rows = (data ?? []) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    startsAt: String(row.starts_at),
    venue: (row.venue as string | null) ?? undefined,
    dressCode: (row.dress_code as string | null) ?? undefined,
    rsvpStatus: (row.rsvps as { status?: EventSummary['rsvpStatus'] }[] | null)?.[0]?.status,
  }));
}

export async function setRsvp(
  client: AppSupabaseClient,
  eventId: string,
  status: NonNullable<EventSummary['rsvpStatus']>,
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error } = await client
    .from('rsvps')
    // Placeholder Database types — payload typing arrives with `gen types`.
    .upsert({ event_id: eventId, user_id: uid, status, responded_at: new Date().toISOString() } as never);
  if (error) throw error;
}

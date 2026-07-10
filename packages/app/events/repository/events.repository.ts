/**
 * §3.1: the ONLY code in the events domain that touches @sos/supabase.
 * Runtime-agnostic (§4.1): callers inject the client (browser, native, or a
 * token-scoped server client) so the same repository runs on every runtime.
 */
import type { AppSupabaseClient } from '@sos/supabase';
import type { EventSummary, EventDetail } from '../types/events.types';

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

export async function getEventDetail(
  client: AppSupabaseClient,
  eventId: string,
): Promise<EventDetail | null> {
  const { data, error } = await client
    .from('events')
    .select(
      'id, title, description, starts_at, ends_at, venue, venue_map_url, dress_code, ' +
      'arrival_notes, required_music, director_notes, event_type, rsvps(status), attendance(checked_in_at)',
    )
    .eq('id', eventId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as Record<string, unknown>;
  return {
    id: String(row.id),
    title: String(row.title),
    startsAt: String(row.starts_at),
    endsAt: (row.ends_at as string | null) ?? undefined,
    description: (row.description as string | null) ?? undefined,
    venue: (row.venue as string | null) ?? undefined,
    venueMapUrl: (row.venue_map_url as string | null) ?? undefined,
    dressCode: (row.dress_code as string | null) ?? undefined,
    arrivalNotes: (row.arrival_notes as string | null) ?? undefined,
    requiredMusic: (row.required_music as string | null) ?? undefined,
    directorNotes: (row.director_notes as string | null) ?? undefined,
    eventType: (row.event_type as EventDetail['eventType']) ?? 'other',
    rsvpStatus: (row.rsvps as { status?: EventSummary['rsvpStatus'] }[] | null)?.[0]?.status,
    checkedIn: Boolean((row.attendance as unknown[] | null)?.length),
  };
}

export async function checkInToEvent(
  client: AppSupabaseClient,
  eventId: string,
  method: 'qr' | 'manual',
): Promise<void> {
  const { data: userData } = await client.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not signed in');
  const { error } = await client
    .from('attendance')
    .upsert({ event_id: eventId, user_id: uid, method, checked_in_at: new Date().toISOString() } as never);
  if (error) throw error;
}

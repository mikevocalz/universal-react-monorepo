import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

/** Channel naming convention: sos:<domain>:<entity-id>. */
export function channelName(domain: string, entityId: string): string {
  return `sos:${domain}:${entityId}`;
}

export function subscribeToChannel(
  client: SupabaseClient<Database>,
  name: string,
  onMessage: (event: string, payload: unknown) => void,
) {
  const channel = client.channel(name);
  channel.on('broadcast', { event: '*' }, (msg) => onMessage(msg.event, msg.payload));
  channel.subscribe();
  return () => void client.removeChannel(channel);
}

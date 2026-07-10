'use client';
import { useEffect, useState } from 'react';
import { channelName, subscribeToChannel } from '@sos/supabase';
import { getSupabase } from '../../auth/repository/client';

/** §11: realtime new-post indicator — never shifts the list; the user taps to
 *  refresh. Graceful no-op when Supabase is unconfigured. */
export function useNewPostIndicator(orgId = 'org') {
  const [hasNew, setHasNew] = useState(false);
  useEffect(() => {
    try {
      return subscribeToChannel(getSupabase(), channelName('feed', orgId), (event) => {
        if (event === 'new-post') setHasNew(true);
      });
    } catch {
      return undefined; // unconfigured env — indicator stays off
    }
  }, [orgId]);
  return { hasNew, clear: () => setHasNew(false) };
}

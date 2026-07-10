'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listUpcomingEvents } from '../repository/events.repository';
import { eventsKeys } from './events.keys';

export function useUpcomingEvents() {
  return useQuery({
    queryKey: eventsKeys.upcoming(),
    queryFn: () => listUpcomingEvents(getSupabase()),
  });
}

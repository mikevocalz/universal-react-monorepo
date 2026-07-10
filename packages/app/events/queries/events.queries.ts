'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listUpcomingEvents, getEventDetail } from '../repository/events.repository';
import { eventsKeys } from './events.keys';

export function useUpcomingEvents() {
  return useQuery({
    queryKey: eventsKeys.upcoming(),
    queryFn: () => listUpcomingEvents(getSupabase()),
  });
}

export function useEventDetail(eventId: string) {
  return useQuery({
    queryKey: eventsKeys.detail(eventId),
    queryFn: () => getEventDetail(getSupabase(), eventId),
    enabled: !!eventId,
  });
}

export function useTonightsEvent() {
  return useQuery({
    queryKey: eventsKeys.tonight(),
    queryFn: async () => {
      const events = await listUpcomingEvents(getSupabase());
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      // first upcoming event that starts today (list is already start-ascending)
      return events.find((e) => new Date(e.startsAt) <= endOfDay) ?? null;
    },
  });
}

'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { checkInToEvent } from '../../events/repository/events.repository';
import { eventsKeys } from '../../events/queries/events.keys';
import type { EventDetail } from '../../events/types/events.types';

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, method = 'manual' }: { eventId: string; method?: 'qr' | 'manual' }) =>
      checkInToEvent(getSupabase(), eventId, method),
    onMutate: async ({ eventId }) => {
      await queryClient.cancelQueries({ queryKey: eventsKeys.detail(eventId) });
      const previous = queryClient.getQueryData<EventDetail>(eventsKeys.detail(eventId));
      queryClient.setQueryData<EventDetail>(eventsKeys.detail(eventId), (old) =>
        old ? { ...old, checkedIn: true } : old,
      );
      return { previous, eventId };
    },
    onError: (_e, _i, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(eventsKeys.detail(ctx.eventId), ctx.previous);
    },
    onSettled: (_d, _e, { eventId }) => {
      void queryClient.invalidateQueries({ queryKey: eventsKeys.detail(eventId) });
    },
  });
}

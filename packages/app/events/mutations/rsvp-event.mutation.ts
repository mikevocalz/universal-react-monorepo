'use client';
/**
 * THE mutation template (§4): typed input, permission check, optimistic
 * update, rollback on error, invalidation. Copy this shape for every mutation.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { can, type Role } from '../../permissions';
import { getSupabase } from '../../auth/repository/client';
import { setRsvp } from '../repository/events.repository';
import { eventsKeys } from '../queries/events.keys';
import type { EventSummary } from '../types/events.types';

export interface RsvpInput {
  eventId: string;
  status: NonNullable<EventSummary['rsvpStatus']>;
  /** From useSession() — permission checks are explicit, never implied. */
  role: Role;
}

export function useRsvpEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, status, role }: RsvpInput) => {
      if (!can(role, 'events.rsvp')) throw new Error('Not allowed to RSVP');
      await setRsvp(getSupabase(), eventId, status);
    },
    onMutate: async ({ eventId, status }) => {
      await queryClient.cancelQueries({ queryKey: eventsKeys.upcoming() });
      const previous = queryClient.getQueryData<EventSummary[]>(eventsKeys.upcoming());
      queryClient.setQueryData<EventSummary[]>(eventsKeys.upcoming(), (old) =>
        old?.map((e) => (e.id === eventId ? { ...e, rsvpStatus: status } : e)),
      );
      return { previous };
    },
    onError: (_err, _input, context) => {
      // rollback — the optimistic write never survives a failed mutation
      if (context?.previous) {
        queryClient.setQueryData(eventsKeys.upcoming(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: eventsKeys.all });
    },
  });
}

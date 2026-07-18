'use client';
import { useSession } from '../../auth/session';
import {
  useEventDetail, useRsvpEvent, buildIcs, EventDetailView,
} from '../../events';
import { useCheckIn } from '../../attendance';

export interface EventDetailScreenProps {
  eventId: string;
  onExportIcs?: (ics: string, title: string) => void | Promise<unknown>;
}

export function EventDetailScreen({ eventId, onExportIcs }: EventDetailScreenProps) {
  const session = useSession();
  const detail = useEventDetail(eventId);
  const rsvp = useRsvpEvent();
  const checkIn = useCheckIn();

  const exportIcs = async () => {
    if (!detail.data) return;
    const ics = buildIcs(detail.data);
    await onExportIcs?.(ics, detail.data.title);
  };

  return (
    <EventDetailView
      event={detail.data}
      loading={detail.isLoading}
      error={detail.isError ? (detail.error instanceof Error ? detail.error.message : 'Error') : undefined}
      rsvping={rsvp.isPending}
      checkingIn={checkIn.isPending}
      onRsvp={(status) => rsvp.mutate({ eventId, status, role: session.role })}
      onCheckIn={() => checkIn.mutate({ eventId, method: 'manual' })}
      onExportIcs={exportIcs}
    />
  );
}

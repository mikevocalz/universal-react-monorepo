'use client';
import { Share, Platform } from 'react-native';
import { useSession } from '../../auth/session';
import {
  useEventDetail, useRsvpEvent, buildIcs, EventDetailView,
} from '../../events';
import { useCheckIn } from '../../attendance';

export interface EventDetailScreenProps {
  eventId: string;
}

export function EventDetailScreen({ eventId }: EventDetailScreenProps) {
  const session = useSession();
  const detail = useEventDetail(eventId);
  const rsvp = useRsvpEvent();
  const checkIn = useCheckIn();

  const exportIcs = async () => {
    if (!detail.data) return;
    const ics = buildIcs(detail.data);
    if (Platform.OS === 'web') {
      const url = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
      const a = document.createElement('a');
      a.href = url;
      a.download = `${detail.data.title}.ics`;
      a.click();
    } else {
      await Share.share({ message: ics, title: detail.data.title });
    }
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

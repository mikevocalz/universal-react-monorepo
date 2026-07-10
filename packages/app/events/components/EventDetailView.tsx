'use client';
import { View, ScrollView } from '@sos/ui/tw';
import {
  Container, Card, Heading, Text, Button, Badge, LoadingSkeleton, EmptyState,
} from '@sos/ui';
import { Link } from '@sos/ui/primitives';
import { eventDateParts } from '../../calendar';
import { CommentsSection } from '../../comments';
import type { EventDetail } from '../types/events.types';

export interface EventDetailViewProps {
  event?: EventDetail | null;
  loading?: boolean;
  error?: string;
  rsvping?: boolean;
  checkingIn?: boolean;
  onRsvp?: (status: 'going' | 'maybe' | 'declined') => void;
  onCheckIn?: () => void;
  onExportIcs?: () => void;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between gap-4 border-b border-border py-3">
      <Text variant="label" tone="muted">{label}</Text>
      <Text className="flex-1 text-right">{value}</Text>
    </View>
  );
}

// §8 events brief: date as typographic art, venue map card, clean info stack,
// director notes as prose, RSVP as the single persistent bottom action.
export function EventDetailView({
  event, loading, error, rsvping, checkingIn, onRsvp, onCheckIn, onExportIcs,
}: EventDetailViewProps) {
  if (loading) {
    return (
      <Container width="detail" className="gap-4 py-6">
        <LoadingSkeleton variant="card" />
        <LoadingSkeleton variant="line" count={4} />
      </Container>
    );
  }
  if (error || !event) {
    return (
      <Container width="detail" className="py-12">
        <EmptyState
          icon={<Text className="text-4xl">🗓</Text>}
          title={error ? 'Could not load this event' : 'Event not found'}
          description={error}
        />
      </Container>
    );
  }
  const { day, month, time } = eventDateParts(event.startsAt);
  const going = event.rsvpStatus === 'going';
  return (
    <View className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1">
      <ScrollView className="flex-1">
        <Container width="detail" className="gap-5 py-6 pb-28">
          <View className="flex-row items-center gap-5">
            <View className="items-center rounded-card bg-surface-sunken px-5 py-3">
              <Text className="font-display text-display-md text-primary">{day}</Text>
              <Text variant="label" tone="muted">{month}</Text>
            </View>
            <View className="flex-1 gap-1">
              <Heading level={1} size="display-sm">{event.title}</Heading>
              <Text tone="muted">{time}</Text>
            </View>
          </View>

          {event.venue ? (
            <Card elevation="flat" className="gap-1">
              <Text variant="label" tone="muted">Venue</Text>
              <Text className="text-lg">{event.venue}</Text>
              {event.venueMapUrl ? (
                <Link href={event.venueMapUrl} className="text-accent">Open in Maps →</Link>
              ) : null}
            </Card>
          ) : null}

          <View>
            {event.arrivalNotes ? <InfoRow label="Arrival" value={event.arrivalNotes} /> : null}
            {event.dressCode ? <InfoRow label="Dress code" value={event.dressCode} /> : null}
            {event.requiredMusic ? <InfoRow label="Music" value={event.requiredMusic} /> : null}
          </View>

          {event.directorNotes ? (
            <View className="max-w-content-prose gap-1">
              <Heading level={2} size="title" className="text-lg">Director notes</Heading>
              <Text tone="muted" className="leading-6">{event.directorNotes}</Text>
            </View>
          ) : null}

          <View className="flex-row flex-wrap gap-2">
            {event.checkedIn ? (
              <Badge tone="success" label="Checked in ✓" />
            ) : (
              <Button
                title="I am here — check in"
                variant="outline"
                size="sm"
                loading={checkingIn}
                onPress={onCheckIn}
              />
            )}
            <Button title="Add to calendar" variant="ghost" size="sm" onPress={onExportIcs} />
          </View>
          {/* §3.1 universality: the SAME comments domain that serves posts */}
          <CommentsSection entityType="event" entityId={event.id} />
        </Container>
      </ScrollView>

      {/* §8: RSVP as the single persistent bottom action */}
      <View className="absolute inset-x-0 bottom-0 border-t border-border bg-surface-raised p-4">
        <Container width="detail">
          <Button
            fullWidth
            title={going ? 'Going ✓ (tap to change)' : 'RSVP — I will be there'}
            variant={going ? 'outline' : 'primary'}
            loading={rsvping}
            onPress={() => onRsvp?.(going ? 'declined' : 'going')}
          />
        </Container>
      </View>
    </View>
  );
}

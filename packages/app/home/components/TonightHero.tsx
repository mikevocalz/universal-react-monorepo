'use client';
import { View } from '@sos/ui/tw';
import { Card, Heading, Text, Button, Badge, LoadingSkeleton } from '@sos/ui';
import { eventDateParts } from '../../calendar';
import type { EventSummary } from '../../events';

export interface TonightHeroProps {
  event?: EventSummary | null;
  loading?: boolean;
  rsvping?: boolean;
  checkedIn?: boolean;
  onRsvp?: (status: 'going' | 'declined') => void;
  onPress?: () => void;
}

/** §8 Home brief: tonight's rehearsal as the hero — venue + time large,
 *  one-tap RSVP, dress-code chip. Full-width; the container owns the cap. */
export function TonightHero({ event, loading, rsvping, onRsvp, onPress }: TonightHeroProps) {
  if (loading) return <LoadingSkeleton variant="card" />;
  if (!event) {
    return (
      <Card elevation="flat" className="items-center gap-1 py-6">
        <Text tone="muted">Nothing on the calendar tonight.</Text>
        <Text variant="caption" tone="muted">Rest that voice. 🎶</Text>
      </Card>
    );
  }
  const { time } = eventDateParts(event.startsAt);
  const going = event.rsvpStatus === 'going';
  return (
    <Card className="gap-4 bg-burgundy-900 p-5" padded>
      <View className="gap-1">
        <Text variant="label" className="text-ember-400">Tonight</Text>
        <Heading level={2} size="display-sm" className="text-ink-50" onPress={onPress}>
          {event.title}
        </Heading>
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className="text-lg font-medium text-ink-100">{time}</Text>
          {event.venue ? (
            <>
              <Text className="text-ink-400">·</Text>
              <Text className="text-lg text-ink-200">{event.venue}</Text>
            </>
          ) : null}
        </View>
      </View>
      <View className="flex-row items-center justify-between gap-3">
        {event.dressCode ? <Badge tone="accent" label={event.dressCode} /> : <View />}
        <Button
          title={going ? 'Going ✓' : 'RSVP — I will be there'}
          variant={going ? 'outline' : 'accent'}
          size="md"
          loading={rsvping}
          onPress={() => onRsvp?.(going ? 'declined' : 'going')}
          className={going ? 'border-ink-500' : ''}
        />
      </View>
    </Card>
  );
}

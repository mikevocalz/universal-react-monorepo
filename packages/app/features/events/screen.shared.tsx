'use client';
import { useState } from 'react';
import { View, ScrollView, Pressable } from '@sos/ui/tw';
import {
  Container, Heading, Text, EventCard, EmptyState, LoadingSkeleton, IconButton,
} from '@sos/ui';
import { useSession, useCan } from '../../auth/session';
import { useUpcomingEvents, type EventSummary } from '../../events';
import { MonthGrid } from '../../events/components/MonthGrid';
import { groupAgenda, filterWeek, eventDateParts, type CalendarView } from '../../calendar';

export interface EventsScreenProps {
  onOpenEvent?: (id: string) => void;
  onAddEvent?: () => void;
}

const VIEWS: CalendarView[] = ['agenda', 'week', 'month'];

function EventRow({ event, onPress }: { event: EventSummary; onPress?: () => void }) {
  const { day, month, time } = eventDateParts(event.startsAt);
  return (
    <EventCard
      day={day}
      month={month}
      title={event.title}
      venue={event.venue}
      timeLabel={time}
      rsvpLabel={event.rsvpStatus === 'going' ? 'Going' : undefined}
      onPress={onPress}
    />
  );
}

// §9 toolbar: view toggle + permission-gated add. §11: agenda/week/month views.
export function EventsScreen({ onOpenEvent, onAddEvent }: EventsScreenProps) {
  useSession();
  const canManage = useCan('events.manage');
  const [view, setView] = useState<CalendarView>('agenda');
  const events = useUpcomingEvents();
  const now = new Date();

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="feed" className="gap-4 py-6">
        <View className="flex-row items-center justify-between">
          <Heading level={1} size="display-sm">Events</Heading>
          {canManage ? (
            <IconButton
              aria-label="Add event"
              variant="primary"
              icon={<Text className="text-xl text-on-primary">＋</Text>}
              onPress={onAddEvent}
            />
          ) : null}
        </View>

        <View className="flex-row gap-1 self-start rounded-full bg-surface-sunken p-1">
          {VIEWS.map((v) => (
            <Pressable
              key={v}
              onPress={() => setView(v)}
              role="tab"
              aria-selected={view === v}
              className={`rounded-full px-4 py-1.5 ${view === v ? 'bg-surface-raised shadow-card' : ''}`}
            >
              <Text variant="caption" className={view === v ? 'font-semibold text-primary' : 'text-text-muted'}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {events.isLoading ? (
          <View className="gap-3">
            <LoadingSkeleton variant="card" />
            <LoadingSkeleton variant="card" />
          </View>
        ) : events.isError ? (
          <EmptyState
            icon={<Text className="text-4xl">🗓</Text>}
            title="Could not load events"
            description={events.error instanceof Error ? events.error.message : undefined}
          />
        ) : !events.data?.length ? (
          <EmptyState
            icon={<Text className="text-4xl">🗓</Text>}
            title="Nothing scheduled yet"
            description="New events appear here when your director posts them."
          />
        ) : view === 'month' ? (
          <MonthGrid
            events={events.data}
            year={now.getFullYear()}
            month={now.getMonth()}
            onSelectEvent={(e) => onOpenEvent?.(e.id)}
          />
        ) : view === 'week' ? (
          <View className="gap-3">
            {filterWeek(events.data).map((e) => (
              <EventRow key={e.id} event={e} onPress={() => onOpenEvent?.(e.id)} />
            ))}
            {!filterWeek(events.data).length ? (
              <Text tone="muted">A quiet week — nothing in the next 7 days.</Text>
            ) : null}
          </View>
        ) : (
          <View className="gap-5">
            {groupAgenda(events.data).map((section) => (
              <View key={section.title} className="gap-3">
                <Text variant="label" tone="muted">{section.title}</Text>
                {section.events.map((e) => (
                  <EventRow key={e.id} event={e} onPress={() => onOpenEvent?.(e.id)} />
                ))}
              </View>
            ))}
          </View>
        )}
      </Container>
    </ScrollView>
  );
}

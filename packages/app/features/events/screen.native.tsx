import { View, ScrollView } from '@sos/ui/tw';
import { Container, EventCard, EmptyState, Text } from '@sos/ui';

// Native fork — placeholder list; real data wiring lands in PROMPT-9.
export function EventsScreen() {
  return (
    <ScrollView className="flex-1 bg-surface">
      <Container width="feed" className="gap-3 py-4">
        <EventCard day="14" month="DEC" title="Holiday Concert" venue="Rockport Opera House" timeLabel="Doors 6:30 PM" rsvpLabel="Going" />
        <EventCard day="16" month="DEC" title="Full choir rehearsal" venue="Sanctuary" timeLabel="7:00 PM" />
        <View className="pt-6">
          <EmptyState
            icon={<Text className="text-4xl">🗓</Text>}
            title="That is everything scheduled"
            description="New events appear here when your director posts them."
          />
        </View>
      </Container>
    </ScrollView>
  );
}

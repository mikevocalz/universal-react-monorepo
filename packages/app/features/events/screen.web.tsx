import { Main, Section } from '@sos/ui/tw';
import { Container, EventCard, Heading } from '@sos/ui';

// Web fork — semantic landmarks; real data wiring lands in PROMPT-9.
export function EventsScreen() {
  return (
    <Main className="flex-1 bg-surface py-6">
      <Container width="feed" className="gap-3">
        <Heading level={1} size="display-sm">Events</Heading>
        <Section className="gap-3">
          <EventCard day="14" month="DEC" title="Holiday Concert" venue="Rockport Opera House" timeLabel="Doors 6:30 PM" rsvpLabel="Going" />
          <EventCard day="16" month="DEC" title="Full choir rehearsal" venue="Sanctuary" timeLabel="7:00 PM" />
        </Section>
      </Container>
    </Main>
  );
}

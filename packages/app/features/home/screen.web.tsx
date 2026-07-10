'use client';
import { View, Main, Section } from '@sos/ui/tw';
import { Container, Heading, Text } from '@sos/ui';
import { useSession } from '../../auth/session';
import { AboutCard } from '../../about';
import { TonightHero, DirectorRail, NewThisWeekRail } from '../../home';
import { useTonightsEvent, useRsvpEvent } from '../../events';

const VOICE_LABEL: Record<string, string> = {
  soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass',
};

// Web fork — Next's own RSC composes server content (§4.1); Expo Server
// Function islands are native-only.
export function HomeScreen() {
  const session = useSession();
  const tonight = useTonightsEvent();
  const rsvp = useRsvpEvent();

  return (
    <Main className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface py-8">
      <Container width="feed" className="gap-6">
        <View className="gap-0.5">
          <Heading level={1} size="display-sm">
            Good evening, {session.displayName ?? 'friend'}
          </Heading>
          {session.voicePart ? (
            <Text tone="muted">{VOICE_LABEL[session.voicePart]} section</Text>
          ) : null}
        </View>
        <Section className="gap-6">
          <TonightHero
            event={tonight.data}
            loading={tonight.isLoading}
            rsvping={rsvp.isPending}
            onRsvp={(status) =>
              tonight.data &&
              rsvp.mutate({ eventId: tonight.data.id, status, role: session.role })
            }
          />
          <DirectorRail />
          <NewThisWeekRail />
          <AboutCard />
        </Section>
      </Container>
    </Main>
  );
}

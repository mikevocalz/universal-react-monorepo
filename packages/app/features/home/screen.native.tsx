'use client';
import { View, ScrollView } from '@sos/ui/tw';
import { Container, Heading, Text } from '@sos/ui';
import { useSession } from '../../auth/session';
import { ServerIsland } from '../../rsc/ServerIsland';
import { AboutCard } from '../../about';
import { TonightHero, DirectorRail, NewThisWeekRail } from '../../home';
import { renderDirectorRail, renderNewThisWeekRail } from '../../home/server/render-home-rails';
import { useTonightsEvent, useRsvpEvent } from '../../events';

const VOICE_LABEL: Record<string, string> = {
  soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass',
};

// §8 Home brief: a personal "Today" page, not a widget grid.
export function HomeScreen() {
  const session = useSession();
  const tonight = useTonightsEvent();
  const rsvp = useRsvpEvent();

  return (
    <ScrollView className="flex-1 bg-surface">
      <Container width="feed" className="gap-6 py-6">
        <View className="gap-0.5">
          <Heading level={1} size="display-sm">
            Good evening, {session.displayName ?? 'friend'}
          </Heading>
          {session.voicePart ? (
            <Text tone="muted">{VOICE_LABEL[session.voicePart]} section</Text>
          ) : null}
        </View>

        <TonightHero
          event={tonight.data}
          loading={tonight.isLoading}
          rsvping={rsvp.isPending}
          onRsvp={(status) =>
            tonight.data &&
            rsvp.mutate({ eventId: tonight.data.id, status, role: session.role })
          }
        />

        <ServerIsland
          serverFn={renderDirectorRail}
          clientFallback={<DirectorRail />}
          loading={<DirectorRail />}
        />
        <ServerIsland
          serverFn={renderNewThisWeekRail}
          clientFallback={<NewThisWeekRail />}
          loading={<NewThisWeekRail />}
        />
        <ServerIsland
          serverFn={async () => (await import('../../about/server/render-about-card')).renderAboutCard()}
          clientFallback={<AboutCard />}
          loading={<AboutCard />}
        />
      </Container>
    </ScrollView>
  );
}

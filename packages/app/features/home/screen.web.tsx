import { Main, Section } from '@sos/ui/tw';
import { Container, Heading, Text } from '@sos/ui';
import { AboutCard } from '../../about';

// Web fork — Next's own RSC serves server-composed content (§4.1: Expo RSC
// payloads are never served from the Vercel apps); the About card renders
// as the client twin here.
export function HomeScreen() {
  return (
    <Main className="flex-1 bg-surface py-6">
      <Container width="feed" className="gap-4">
        <Section className="items-center gap-1">
          <Heading level={1} size="display-sm">SOS Inspires</Heading>
          <Text tone="muted">Songs of Solomon — An Inspirational Ensemble</Text>
        </Section>
        <AboutCard />
      </Container>
    </Main>
  );
}

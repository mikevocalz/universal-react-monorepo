import { View, ScrollView } from '@sos/ui/tw';
import { Container, Heading, Text } from '@sos/ui';
import { ServerIsland } from '../../rsc/ServerIsland';
import { AboutCard } from '../../about';
import { renderAboutCard } from '../../about/server/render-about-card';

// Native fork — §4.1 demo: the About card streams from a Server Function when
// EXPO_PUBLIC_SERVER_FUNCTIONS=1; otherwise the client twin renders identically.
export function HomeScreen() {
  return (
    <ScrollView className="flex-1 bg-surface">
      <Container width="feed" className="gap-4 py-6">
        <View className="items-center gap-1">
          <Heading level={1} size="display-sm">SOS Inspires</Heading>
          <Text tone="muted">Songs of Solomon — An Inspirational Ensemble</Text>
        </View>
        <ServerIsland
          serverFn={renderAboutCard}
          clientFallback={<AboutCard />}
          loading={<AboutCard />}
        />
      </Container>
    </ScrollView>
  );
}

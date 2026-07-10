'use client';
/**
 * PLATFORM FORK — justification (§7): web plays video with the platform's own
 * <video> element (range streaming, PiP, fullscreen, cast affordances built
 * in). Native fork uses expo-video.
 */
import { View } from '@sos/ui/tw';
import { Container, Heading, Text, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useMediaLibrary } from '../../media';

export function VideoScreen({ mediaId }: { mediaId: string }) {
  const library = useMediaLibrary();
  const item = library.data?.find((m) => m.id === mediaId);
  const source = item?.bunnyVideoId
    ? `https://iframe.mediadelivery.net/play/${item.bunnyVideoId}` // Bunny Stream (real embed wiring at provisioning)
    : item?.path ?? undefined;

  if (library.isLoading) {
    return (
      <Container width="detail" className="min-h-screen gap-4 py-6">
        <LoadingSkeleton variant="card" />
      </Container>
    );
  }
  if (!item) {
    return (
      <Container width="detail" className="min-h-screen py-12">
        <EmptyState icon={<Text className="text-4xl">🎬</Text>} title="Video not found" />
      </Container>
    );
  }
  return (
    <View className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="detail" className="gap-4 py-6">
        <div className="aspect-video w-full overflow-hidden rounded-card bg-ink-950">
          <video
            src={source}
            poster={item.posterUri}
            controls
            playsInline
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <Heading level={1} size="display-sm">{item.title}</Heading>
        {item.description ? <Text tone="muted">{item.description}</Text> : null}
      </Container>
    </View>
  );
}

'use client';
import { useVideoPlayer, VideoView } from 'expo-video';
import { View } from '@sos/ui/tw';
import { Container, Heading, Text, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useMediaLibrary } from '../../media';
import { requestAudioFocus } from '../../player';

// PLATFORM FORK — native: expo-video (§11). Casting: VideoView shows AirPlay/cast affordances
// where the platform supports them (allowsExternalPlayback default).
export function VideoScreen({ mediaId }: { mediaId: string }) {
  const library = useMediaLibrary();
  const item = library.data?.find((m) => m.id === mediaId);
  const source = item?.bunnyVideoId
    ? `https://iframe.mediadelivery.net/play/${item.bunnyVideoId}` // Bunny Stream (real embed URL wiring at provisioning)
    : item?.path ?? null;
  const player = useVideoPlayer(source, (p) => {
    p.staysActiveInBackground = false;
  });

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
        <View className="aspect-video w-full overflow-hidden rounded-card bg-ink-950">
          <VideoView
            player={player}
            style={{ width: '100%', height: '100%' }}
            fullscreenOptions={{ enable: true }}
            allowsPictureInPicture
          />
        </View>
        <Heading level={1} size="display-sm">{item.title}</Heading>
        {item.description ? <Text tone="muted">{item.description}</Text> : null}
      </Container>
    </View>
  );
}

// Pause the persistent audio player when video takes over (§11.1 arbiter).
export function useVideoTakesFocus() {
  requestAudioFocus('media-player');
}

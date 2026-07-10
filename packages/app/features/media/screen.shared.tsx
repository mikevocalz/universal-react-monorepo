'use client';
import { View, ScrollView } from '@sos/ui/tw';
import { Container, Heading, Text, MediaCard, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useMediaLibrary, type MediaItem } from '../../media';
import { MediaHero } from '../../media/components/MediaHero';
import { playbackService } from '../../player';

const fmtMeta = (m: MediaItem) => {
  const bits: string[] = [];
  if (m.recordedAt) bits.push(new Date(m.recordedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
  if (m.durationSeconds) bits.push(`${Math.round(m.durationSeconds / 60)} min`);
  return bits.join(' · ') || m.kind;
};

// §8 media brief: editorial, magazine-like — hero + horizontal rails by
// collection; photography-first cards, never icon-plus-label tiles.
export function MediaScreen({ onOpenVideo }: { onOpenVideo?: (id: string) => void }) {
  const library = useMediaLibrary();
  const items = library.data ?? [];
  const featured = items.find((m) => m.featured) ?? items[0];
  const collections = [...new Set(items.map((m) => m.collection ?? 'Performances'))];

  const open = (m: MediaItem) => {
    if (m.kind === 'audio' && m.path) {
      playbackService.playQueue([
        { id: m.id, title: m.title, subtitle: fmtMeta(m), uri: m.path, coverUri: m.posterUri, durationSeconds: m.durationSeconds },
      ]);
    } else {
      onOpenVideo?.(m.id);
    }
  };

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="wide" className="gap-6 py-6">
        <Heading level={1} size="display-sm">Media</Heading>
        {library.isLoading ? (
          <View className="gap-4">
            <LoadingSkeleton variant="card" />
            <LoadingSkeleton variant="line" count={2} />
          </View>
        ) : library.isError ? (
          <EmptyState
            icon={<Text className="text-4xl">🎬</Text>}
            title="Media is unavailable"
            description={library.error instanceof Error ? library.error.message : undefined}
          />
        ) : !items.length ? (
          <EmptyState
            icon={<Text className="text-4xl">🎬</Text>}
            title="No media yet"
            description="Performances and rehearsal videos appear here once uploaded."
          />
        ) : (
          <>
            {featured ? <MediaHero item={featured} onPress={() => open(featured)} /> : null}
            {collections.map((c) => {
              const rail = items.filter((m) => (m.collection ?? 'Performances') === c && m.id !== featured?.id);
              if (!rail.length) return null;
              return (
                <View key={c} className="gap-2">
                  <Heading level={2} size="title" className="text-lg">{c}</Heading>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4">
                    {rail.map((m) => (
                      <View key={m.id} className="w-72">
                        <MediaCard
                          title={m.title}
                          metadata={fmtMeta(m)}
                          coverUri={m.posterUri}
                          onPress={() => open(m)}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </View>
              );
            })}
          </>
        )}
      </Container>
    </ScrollView>
  );
}

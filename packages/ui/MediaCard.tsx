import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';

// §8: media is photography-first — cover art leads, one quiet metadata line under it.
const mediaCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    cover: 'aspect-video w-full items-center justify-center bg-burgundy-200',
    glyph: 'font-display text-4xl text-burgundy-800',
    body: 'gap-1 p-4',
    metaRow: 'flex-row items-center gap-1.5',
    liveDot: 'h-2 w-2 rounded-full bg-danger',
  },
});

export interface MediaCardProps {
  title: string;
  /** Single-line quiet metadata, e.g. "Easter 2025 · 12 min" */
  metadata: string;
  coverUri?: string;
  live?: boolean;
  onPress?: () => void;
  className?: string;
}

export function MediaCard({
  title, metadata, coverUri, live, onPress, className,
}: MediaCardProps) {
  const { root, cover, glyph, body, metaRow, liveDot } = mediaCard();
  return (
    <Pressable onPress={onPress} className={root({ className })} aria-label={title}>
      <Card padded={false}>
        <View className={cover()}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={{ width: '100%', height: '100%' }} alt={title} />
          ) : (
            <Text className={glyph()}>♪</Text>
          )}
        </View>
        <View className={body()}>
          <Text variant="heading" numberOfLines={1}>{title}</Text>
          <View className={metaRow()}>
            {live ? (
              <>
                <View className={liveDot()} />
                <Text variant="caption" tone="danger">Live</Text>
                <Text variant="caption" tone="muted">·</Text>
              </>
            ) : null}
            <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
              {metadata}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

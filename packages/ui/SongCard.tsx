import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';
import { VoicePartBadge, type VoicePart } from './Badge';

// §8: cover-art-first with a single-line quiet metadata row ("key · tempo · duration").
const songCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    cover: 'aspect-square w-full items-center justify-center bg-burgundy-200',
    glyph: 'font-display text-5xl text-burgundy-800',
    body: 'gap-1 p-4',
    metaRow: 'flex-row items-center gap-1.5',
    check: 'text-ember-600',
  },
});

export interface SongCardProps {
  title: string;
  composer?: string;
  /** Single-line quiet metadata, e.g. "E♭ major · 96 bpm · 3:42" */
  metadata: string;
  coverUri?: string;
  downloaded?: boolean;
  voicePart?: VoicePart;
  onPress?: () => void;
  className?: string;
}

export function SongCard({
  title, composer, metadata, coverUri, downloaded, voicePart, onPress, className,
}: SongCardProps) {
  const { root, cover, glyph, body, metaRow, check } = songCard();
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
          {composer ? (
            <Text variant="caption" tone="muted" numberOfLines={1}>{composer}</Text>
          ) : null}
          <View className={metaRow()}>
            <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
              {metadata}
            </Text>
            {downloaded ? (
              <>
                <Text variant="caption" tone="muted">·</Text>
                <Text variant="caption" className={check()}>✓ downloaded</Text>
              </>
            ) : null}
          </View>
          {voicePart ? <VoicePartBadge part={voicePart} className="mt-1" /> : null}
        </View>
      </Card>
    </Pressable>
  );
}

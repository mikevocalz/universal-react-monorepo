import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Pressable } from './tw';
import { Text } from './Text';

// Presentational shell — expo-video wiring lands with the media domain (PROMPT-11).
const video = tv({
  slots: {
    root: 'aspect-video w-full items-center justify-center overflow-hidden rounded-card bg-ink-950',
    play: 'items-center justify-center rounded-full bg-ink-950/70 p-4 ' +
      'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    chip: 'absolute bottom-2 right-2 rounded bg-ink-950/70 px-1.5 py-0.5',
  },
});

export interface VideoPlayerProps {
  posterUri?: string;
  durationLabel?: string;
  onPress?: () => void;
  'aria-label'?: string;
  className?: string;
}

export function VideoPlayer({
  posterUri, durationLabel, onPress, className, ...a11y
}: VideoPlayerProps) {
  const s = video();
  return (
    <View className={s.root({ className })}>
      {posterUri ? (
        <Image
          source={{ uri: posterUri }}
          style={{ position: 'absolute', width: '100%', height: '100%' }}
          alt=""
        />
      ) : null}
      <Pressable
        onPress={onPress}
        className={s.play()}
        aria-label={a11y['aria-label'] ?? 'Play video'}
      >
        <Text className="text-3xl text-ink-50">▶</Text>
      </Pressable>
      {durationLabel ? (
        <View className={s.chip()}>
          <Text variant="caption" className="text-ink-50">{durationLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

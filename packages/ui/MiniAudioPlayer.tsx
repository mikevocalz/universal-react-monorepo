'use client';
import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Pressable } from './tw';
import { Text } from './Text';

// §9: rides the tab-bar accessory slot; wins over other accessories when audio is active.
const mini = tv({
  slots: {
    root: 'h-14 flex-row items-center gap-3 border-t border-border bg-surface-raised px-3',
    thumb: 'h-10 w-10 items-center justify-center overflow-hidden rounded-md bg-burgundy-200',
    body: 'flex-1 gap-0',
    control: 'h-11 w-11 items-center justify-center rounded-full ' +
      'transition-opacity duration-fast active:opacity-70 motion-reduce:transition-none',
  },
});

export interface MiniAudioPlayerProps {
  title: string;
  /** e.g. "Alto part · 1:24" */
  subtitle?: string;
  coverUri?: string;
  playing: boolean;
  /** 0–1 */
  progress: number;
  onPlayPause: () => void;
  onClose?: () => void;
  onPress?: () => void;
  className?: string;
}

export function MiniAudioPlayer({
  title, subtitle, coverUri, playing, progress, onPlayPause, onClose, onPress, className,
}: MiniAudioPlayerProps) {
  const s = mini();
  return (
    <View className={className}>
      {/* progress width is data-driven — the one allowed style prop */}
      <View className="h-0.5 w-full bg-surface-sunken">
        <View className="h-0.5 bg-accent" style={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }} />
      </View>
      <Pressable onPress={onPress} className={s.root()} aria-label={`Now playing: ${title}`}>
        <View className={s.thumb()}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={{ width: '100%', height: '100%' }} alt="" />
          ) : (
            <Text className="text-burgundy-800">♪</Text>
          )}
        </View>
        <View className={s.body()}>
          <Text variant="caption" className="font-medium" numberOfLines={1}>{title}</Text>
          {subtitle ? <Text variant="caption" tone="muted" numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        <Pressable onPress={onPlayPause} className={s.control()} aria-label={playing ? 'Pause' : 'Play'}>
          <Text className="text-xl text-text">{playing ? '⏸' : '▶'}</Text>
        </Pressable>
        {onClose ? (
          <Pressable onPress={onClose} className={s.control()} aria-label="Close player">
            <Text tone="muted">✕</Text>
          </Pressable>
        ) : null}
      </Pressable>
    </View>
  );
}

'use client';
import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Pressable } from './tw';
import { Text } from './Text';
import { Badge } from './Badge';

// Expanded player — Apple-Music-grade surface; playback engine wires in later.
const player = tv({
  slots: {
    root: 'items-center gap-6 bg-surface p-6',
    cover: 'aspect-square w-full max-w-content-form items-center justify-center ' +
      'overflow-hidden rounded-card bg-burgundy-200 shadow-raised',
    meta: 'items-center gap-1',
    barTrack: 'h-1 w-full overflow-hidden rounded-full bg-surface-sunken',
    timeRow: 'w-full max-w-content-form flex-row justify-between',
    transport: 'flex-row items-center gap-8',
    control: 'h-11 w-11 items-center justify-center rounded-full ' +
      'transition-opacity duration-fast active:opacity-70 motion-reduce:transition-none',
    playBtn: 'h-16 w-16 items-center justify-center rounded-full bg-primary ' +
      'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    chips: 'flex-row items-center gap-2',
  },
});

export interface AudioPlayerProps {
  title: string;
  subtitle?: string;
  coverUri?: string;
  playing: boolean;
  /** 0–1 */
  progress: number;
  elapsedLabel: string;
  durationLabel: string;
  onPlayPause: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  speedLabel?: string;
  partLabel?: string;
  looping?: boolean;
  onToggleLoop?: () => void;
  className?: string;
}

export function AudioPlayer({
  title, subtitle, coverUri, playing, progress, elapsedLabel, durationLabel,
  onPlayPause, onNext, onPrev, speedLabel, partLabel, looping, onToggleLoop, className,
}: AudioPlayerProps) {
  const s = player();
  return (
    <View className={s.root({ className })}>
      <View className={s.cover()}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={{ width: '100%', height: '100%' }} alt={title} />
        ) : (
          <Text className="font-display text-7xl text-burgundy-800">♪</Text>
        )}
      </View>
      <View className={s.meta()}>
        <Text variant="title" className="text-center" numberOfLines={2}>{title}</Text>
        {subtitle ? <Text tone="muted" numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      <View className="w-full max-w-content-form gap-1.5">
        <View className={s.barTrack()}>
          {/* progress width is data-driven — the one allowed style prop */}
          <View className="h-1 bg-accent" style={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }} />
        </View>
        <View className={s.timeRow()}>
          <Text variant="caption" tone="muted">{elapsedLabel}</Text>
          <Text variant="caption" tone="muted">{durationLabel}</Text>
        </View>
      </View>
      <View className={s.transport()}>
        <Pressable onPress={onPrev} className={s.control()} aria-label="Previous">
          <Text className="text-2xl text-text">⏮</Text>
        </Pressable>
        <Pressable onPress={onPlayPause} className={s.playBtn()} aria-label={playing ? 'Pause' : 'Play'}>
          <Text className="text-3xl text-on-primary">{playing ? '⏸' : '▶'}</Text>
        </Pressable>
        <Pressable onPress={onNext} className={s.control()} aria-label="Next">
          <Text className="text-2xl text-text">⏭</Text>
        </Pressable>
      </View>
      <View className={s.chips()}>
        {speedLabel ? <Badge label={speedLabel} /> : null}
        {partLabel ? <Badge tone="primary" label={partLabel} /> : null}
        {onToggleLoop ? (
          <Pressable onPress={onToggleLoop} aria-label="Toggle loop" className="rounded-full px-2 py-0.5">
            <Text className={looping ? 'text-accent' : 'text-text-muted'}>🔁</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

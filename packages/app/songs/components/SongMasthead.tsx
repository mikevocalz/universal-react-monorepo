'use client';
import { Image } from 'expo-image';
import { View } from '@sos/ui/tw';
import { Heading, Text } from '@sos/ui';
import type { SongDetail } from '../types';

const DIFFICULTY: Record<string, string> = {
  beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced',
};

const fmtDuration = (s?: number) =>
  s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : undefined;

/** §8 song brief: cover-art hero, title + composer/arranger masthead,
 *  key-facts row (key · tempo · difficulty · duration). */
export function SongMasthead({ song }: { song: SongDetail }) {
  const facts = [
    song.songKey,
    song.tempoBpm ? `${song.tempoBpm} bpm` : undefined,
    song.difficulty ? DIFFICULTY[song.difficulty] : undefined,
    fmtDuration(song.durationSeconds),
  ].filter(Boolean);

  return (
    <View className="items-center gap-4">
      <View className="aspect-square w-56 items-center justify-center overflow-hidden rounded-card bg-burgundy-800 shadow-raised">
        {song.coverUri ? (
          <Image source={{ uri: song.coverUri }} style={{ width: '100%', height: '100%' }} alt={song.title} />
        ) : (
          <Text className="font-display text-7xl text-ember-400">♪</Text>
        )}
      </View>
      <View className="items-center gap-1">
        <Heading level={1} size="display-sm" className="text-center">{song.title}</Heading>
        {(song.composer || song.arranger) ? (
          <Text tone="muted" className="text-center">
            {[song.composer, song.arranger ? `arr. ${song.arranger}` : undefined]
              .filter(Boolean).join(' · ')}
          </Text>
        ) : null}
      </View>
      {facts.length ? (
        <View className="flex-row items-center gap-2 rounded-full bg-surface-sunken px-4 py-1.5">
          {facts.map((f, i) => (
            <View key={i} className="flex-row items-center gap-2">
              {i > 0 ? <Text variant="caption" tone="muted">·</Text> : null}
              <Text variant="caption" className="font-medium">{f}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

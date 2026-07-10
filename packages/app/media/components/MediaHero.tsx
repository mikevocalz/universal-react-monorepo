'use client';
import { Image } from 'expo-image';
import { View, Pressable } from '@sos/ui/tw';
import { Heading, Text } from '@sos/ui';
import type { MediaItem } from '../types';

/** §8 media brief: one full-bleed featured performance with title on a scrim. */
export function MediaHero({ item, onPress }: { item: MediaItem; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      aria-label={item.title}
      className="aspect-video w-full overflow-hidden rounded-none sm:rounded-card"
    >
      <View className="absolute inset-0 bg-burgundy-900">
        {item.posterUri ? (
          <Image source={{ uri: item.posterUri }} style={{ width: '100%', height: '100%' }} alt="" />
        ) : null}
      </View>
      {/* scrim */}
      <View className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink-950/90 to-transparent" />
      <View className="absolute inset-x-0 bottom-0 gap-1 p-5">
        <Text variant="label" className="text-ember-400">Featured</Text>
        <Heading level={2} size="display-sm" className="text-ink-50">{item.title}</Heading>
        {item.description ? (
          <Text variant="caption" className="text-ink-200" numberOfLines={1}>{item.description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

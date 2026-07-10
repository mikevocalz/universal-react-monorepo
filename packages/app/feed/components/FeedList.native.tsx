'use client';
import { LegendList } from '@legendapp/list/react-native';
import type { ReactNode } from 'react';
import { View } from '@sos/ui/tw';
import type { FeedPost } from '../types';

export interface FeedListProps {
  posts: FeedPost[];
  renderPost: (post: FeedPost) => ReactNode;
  onEndReached?: () => void;
  header?: ReactNode;
}

/** Native virtualization: Legend List v3 (§2/§12 — virtualize every large list). */
export function FeedList({ posts, renderPost, onEndReached, header }: FeedListProps) {
  return (
    <LegendList
      data={posts}
      keyExtractor={(p: FeedPost) => p.id}
      renderItem={({ item }: { item: FeedPost }) => (
        <View className="pb-3">{renderPost(item)}</View>
      )}
      estimatedItemSize={180}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={header ? <>{header}</> : undefined}
      contentContainerStyle={{ paddingBottom: 24 }}
    />
  );
}

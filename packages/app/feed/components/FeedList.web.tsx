'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { FeedPost } from '../types';

export interface FeedListProps {
  posts: FeedPost[];
  renderPost: (post: FeedPost) => ReactNode;
  onEndReached?: () => void;
  header?: ReactNode;
}

/** Web virtualization: TanStack Virtual (§2 — verified at 1k+ items). */
export function FeedList({ posts, renderPost, onEndReached, header }: FeedListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: posts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200,
    overscan: 6,
  });
  const items = virtualizer.getVirtualItems();
  const lastIndex = items[items.length - 1]?.index ?? -1;
  useEffect(() => {
    if (lastIndex >= posts.length - 3) onEndReached?.();
  }, [lastIndex, posts.length, onEndReached]);

  return (
    <div ref={parentRef} style={{ height: '100%', overflowY: 'auto' }}>
      {header}
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {items.map((v) => (
          <div
            key={v.key}
            data-index={v.index}
            ref={virtualizer.measureElement}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${v.start}px)`, paddingBottom: 12 }}
          >
            {renderPost(posts[v.index]!)}
          </div>
        ))}
      </div>
    </div>
  );
}

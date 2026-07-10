'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listFeed } from '../repository/feed.repository';
import { feedKeys } from './feed.keys';
import type { FeedScope } from '../types';

export function useFeed(scope: FeedScope = 'all') {
  return useInfiniteQuery({
    queryKey: feedKeys.list(scope),
    queryFn: ({ pageParam }) => listFeed(getSupabase(), scope, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
  });
}

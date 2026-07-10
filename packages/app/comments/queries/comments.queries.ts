'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listComments } from '../repository/comments.repository';
import { commentsKeys } from './comments.keys';
import type { CommentEntityType } from '../types';

export function useComments(entityType: CommentEntityType, entityId: string) {
  return useInfiniteQuery({
    queryKey: commentsKeys.entity(entityType, entityId),
    queryFn: ({ pageParam }) => listComments(getSupabase(), entityType, entityId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
    enabled: !!entityId,
  });
}

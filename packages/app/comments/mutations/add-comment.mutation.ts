'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { can, type Role } from '../../permissions';
import { getSupabase } from '../../auth/repository/client';
import { addComment } from '../repository/comments.repository';
import { commentsKeys } from '../queries/comments.keys';
import type { CommentEntityType } from '../types';

export interface AddCommentInput {
  entityType: CommentEntityType;
  entityId: string;
  body: string;
  parentCommentId?: string;
  role: Role;
}

export function useAddComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ entityType, entityId, body, parentCommentId, role }: AddCommentInput) => {
      if (!can(role, 'feed.post')) throw new Error('Not allowed to comment');
      await addComment(getSupabase(), entityType, entityId, body.trim(), parentCommentId);
    },
    onSettled: (_d, _e, { entityType, entityId }) => {
      void queryClient.invalidateQueries({ queryKey: commentsKeys.entity(entityType, entityId) });
    },
  });
}

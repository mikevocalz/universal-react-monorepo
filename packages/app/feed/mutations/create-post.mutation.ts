'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { can, type Role } from '../../permissions';
import { getSupabase } from '../../auth/repository/client';
import { createPost } from '../repository/feed.repository';
import { feedKeys } from '../queries/feed.keys';
import type { FeedPost } from '../types';

export interface CreatePostInput {
  body: string;
  postType: FeedPost['postType'];
  role: Role;
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, postType, role }: CreatePostInput) => {
      if (!can(role, 'feed.post')) throw new Error('Not allowed to post');
      await createPost(getSupabase(), { body: body.trim(), postType });
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: feedKeys.all }),
  });
}

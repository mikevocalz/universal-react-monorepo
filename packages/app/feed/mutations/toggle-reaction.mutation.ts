'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { toggleReaction } from '../../reactions';
import { feedKeys } from '../queries/feed.keys';
import type { FeedPost, FeedScope } from '../types';

export interface ToggleReactionInput {
  postId: string;
  reactionKey: string;
  reacted: boolean;
  scope: FeedScope;
}

type FeedPages = InfiniteData<{ items: FeedPost[]; nextCursor?: string }>;

/** Optimistic reaction toggle with rollback — the polymorphic reactions
 *  domain does the write; this mutation owns the feed-cache surgery. */
export function useToggleReaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, reactionKey, reacted }: ToggleReactionInput) =>
      toggleReaction(getSupabase(), 'post', postId, reactionKey, reacted),
    onMutate: async ({ postId, reactionKey, reacted, scope }) => {
      const key = feedKeys.list(scope);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<FeedPages>(key);
      queryClient.setQueryData<FeedPages>(key, (old) =>
        old && {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map((p) =>
              p.id !== postId
                ? p
                : {
                    ...p,
                    reactions: p.reactions.some((r) => r.key === reactionKey)
                      ? p.reactions.map((r) =>
                          r.key === reactionKey
                            ? { ...r, reacted: !reacted, count: r.count + (reacted ? -1 : 1) }
                            : r,
                        )
                      : [...p.reactions, { key: reactionKey, glyph: '♥', count: 1, reacted: true }],
                  },
            ),
          })),
        },
      );
      return { previous, key };
    },
    onError: (_e, _i, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(ctx.key, ctx.previous);
    },
    onSettled: (_d, _e, { scope }) =>
      void queryClient.invalidateQueries({ queryKey: feedKeys.list(scope) }),
  });
}

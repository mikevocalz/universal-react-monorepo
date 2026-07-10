'use client';
import { useState } from 'react';
import { View } from '@sos/ui/tw';
import { CommentCard, Composer, Text, LoadingSkeleton, Button, Heading } from '@sos/ui';
import { useSession } from '../../auth/session';
import { useComments } from '../queries/comments.queries';
import { useAddComment } from '../mutations/add-comment.mutation';
import type { CommentEntityType } from '../types';

export interface CommentsSectionProps {
  entityType: CommentEntityType;
  entityId: string;
  title?: string;
}

const timeAgo = (iso: string) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs}h` : `${Math.round(hrs / 24)}d`;
};

/** §3.1 universality in the flesh: the SAME section mounts on posts, events,
 *  songs, media — never fork a per-feature copy. */
export function CommentsSection({ entityType, entityId, title = 'Comments' }: CommentsSectionProps) {
  const session = useSession();
  const comments = useComments(entityType, entityId);
  const add = useAddComment();
  const [draft, setDraft] = useState('');

  const items = comments.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View className="gap-3">
      <Heading level={2} size="title" className="text-lg">{title}</Heading>
      {comments.isLoading ? (
        <LoadingSkeleton variant="line" count={3} />
      ) : comments.isError ? (
        <Text tone="muted" variant="caption">Comments are unavailable right now.</Text>
      ) : !items.length ? (
        <Text tone="muted" variant="caption">Be the first to say something kind.</Text>
      ) : (
        <View className="gap-3">
          {items.map((c) => (
            <CommentCard
              key={c.id}
              authorName={c.authorName}
              timestamp={timeAgo(c.createdAt)}
              depth={c.parentCommentId ? 1 : 0}
            >
              {c.body}
            </CommentCard>
          ))}
          {comments.hasNextPage ? (
            <Button
              title="Load more"
              variant="ghost"
              size="sm"
              loading={comments.isFetchingNextPage}
              onPress={() => void comments.fetchNextPage()}
            />
          ) : null}
        </View>
      )}
      <Composer
        value={draft}
        onChangeText={setDraft}
        placeholder="Add a comment…"
        submitting={add.isPending}
        onSubmit={() => {
          if (!draft.trim()) return;
          add.mutate(
            { entityType, entityId, body: draft, role: session.role },
            { onSuccess: () => setDraft('') },
          );
        }}
      />
    </View>
  );
}

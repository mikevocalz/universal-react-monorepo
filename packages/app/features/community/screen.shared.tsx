'use client';
import { useState } from 'react';
import { View, Pressable } from '@sos/ui/tw';
import {
  Container, Heading, Text, PostCard, Composer, EmptyState, LoadingSkeleton, Button,
} from '@sos/ui';
import { useSession } from '../../auth/session';
import {
  useFeed, useCreatePost, useToggleReaction, useNewPostIndicator,
  FeedList, type FeedScope, type FeedPost,
} from '../../feed';
import { CommentsSection } from '../../comments';

const SCOPES: { key: FeedScope; label: string }[] = [
  { key: 'all', label: 'Everyone' },
  { key: 'my-section', label: 'My section' },
  { key: 'alumni', label: 'Alumni' },
];

const timeAgo = (iso: string) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs}h` : `${Math.round(hrs / 24)}d`;
};

// §8 community brief: warm and personal, generous whitespace, quiet reactions.
export function CommunityScreen() {
  const session = useSession();
  const [scope, setScope] = useState<FeedScope>('all');
  const [draft, setDraft] = useState('');
  const [prayer, setPrayer] = useState(false);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const feed = useFeed(scope);
  const create = useCreatePost();
  const react = useToggleReaction();
  const indicator = useNewPostIndicator();

  const posts = feed.data?.pages.flatMap((p) => p.items) ?? [];

  const renderPost = (post: FeedPost) => (
    <View className="gap-2">
      <PostCard
        authorName={post.authorName}
        voicePart={post.voicePart}
        timestamp={timeAgo(post.createdAt)}
        prayerRequest={post.postType === 'prayer_request'}
        reactions={post.reactions.length ? post.reactions : [
          { key: 'amen', glyph: '🙏', count: 0 },
          { key: 'heart', glyph: '♥', count: 0 },
        ]}
        onToggleReaction={(key) => {
          const existing = post.reactions.find((r) => r.key === key);
          react.mutate({ postId: post.id, reactionKey: key, reacted: !!existing?.reacted, scope });
        }}
        commentCountLabel={
          post.commentCount ? `${post.commentCount} comments` : 'Comment'
        }
      >
        {post.body}
      </PostCard>
      <Pressable
        onPress={() => setOpenComments(openComments === post.id ? null : post.id)}
        aria-label="Toggle comments"
        className="self-end px-2"
      >
        <Text variant="caption" tone="accent">
          {openComments === post.id ? 'Hide comments' : 'View comments'}
        </Text>
      </Pressable>
      {openComments === post.id ? (
        <View className="rounded-card bg-surface-raised p-4">
          <CommentsSection entityType="post" entityId={post.id} title="" />
        </View>
      ) : null}
    </View>
  );

  const header = (
    <View className="gap-4 pb-4">
      <Heading level={1} size="display-sm">Community</Heading>
      <View className="flex-row gap-1 self-start rounded-full bg-surface-sunken p-1">
        {SCOPES.map((s) => (
          <Pressable
            key={s.key}
            onPress={() => setScope(s.key)}
            role="tab"
            aria-selected={scope === s.key}
            className={`rounded-full px-4 py-1.5 ${scope === s.key ? 'bg-surface-raised shadow-card' : ''}`}
          >
            <Text variant="caption" className={scope === s.key ? 'font-semibold text-primary' : 'text-text-muted'}>
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {indicator.hasNew ? (
        <Button
          title="New posts — tap to refresh"
          variant="accent"
          size="sm"
          onPress={() => {
            indicator.clear();
            void feed.refetch();
          }}
        />
      ) : null}
      <View className="gap-2">
        <Composer
          value={draft}
          onChangeText={setDraft}
          submitting={create.isPending}
          onSubmit={() =>
            draft.trim() &&
            create.mutate(
              { body: draft, postType: prayer ? 'prayer_request' : 'post', role: session.role },
              { onSuccess: () => { setDraft(''); setPrayer(false); } },
            )
          }
        />
        <Pressable onPress={() => setPrayer(!prayer)} className="self-start" aria-label="Mark as prayer request">
          <Text variant="caption" tone={prayer ? 'accent' : 'muted'}>
            🕯 {prayer ? 'Prayer request — tap to unmark' : 'Mark as prayer request'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="feed" className="flex-1 py-6">
        {feed.isLoading ? (
          <View className="gap-3">
            {header}
            <LoadingSkeleton variant="card" count={3} />
          </View>
        ) : feed.isError ? (
          <View className="gap-3">
            {header}
            <EmptyState
              icon={<Text className="text-4xl">🎶</Text>}
              title="The feed is unavailable"
              description={feed.error instanceof Error ? feed.error.message : undefined}
            />
          </View>
        ) : !posts.length ? (
          <View className="gap-3">
            {header}
            <EmptyState
              icon={<Text className="text-4xl">🎶</Text>}
              title="A quiet moment"
              description="Share a word of encouragement to get things going."
            />
          </View>
        ) : (
          <FeedList
            posts={posts}
            renderPost={renderPost}
            header={header}
            onEndReached={() => feed.hasNextPage && void feed.fetchNextPage()}
          />
        )}
      </Container>
    </View>
  );
}

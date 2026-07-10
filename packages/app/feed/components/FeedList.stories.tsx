import type { Meta, StoryObj } from '@storybook/react-vite';
import { View } from '@sos/ui/tw';
import { PostCard } from '@sos/ui';
import { FeedList } from './FeedList';
import type { FeedPost } from '../types';

const meta = { title: 'Domains/Feed/FeedList', component: FeedList } satisfies Meta<typeof FeedList>;
export default meta;
type Story = StoryObj<typeof meta>;

const PARTS = ['soprano', 'alto', 'tenor', 'bass'] as const;
const posts: FeedPost[] = Array.from({ length: 1000 }, (_, i) => ({
  id: String(i),
  authorId: `u${i}`,
  authorName: `Member ${i + 1}`,
  voicePart: PARTS[i % 4],
  body: `Post #${i + 1} — rehearsal was wonderful tonight. The ${PARTS[i % 4]} section carried the bridge.`,
  imagePaths: [],
  postType: i % 17 === 0 ? 'prayer_request' : 'post',
  pinned: false,
  createdAt: new Date(1767000000000 - i * 3600_000).toISOString(),
  reactions: [{ key: 'amen', glyph: '🙏', count: i % 30 }],
  commentCount: i % 9,
}));

/** PROMPT-10 acceptance: virtualization verified at 1k+ items. */
export const OneThousandPosts: Story = {
  render: () => (
    <View className="mx-auto h-[720px] max-w-content-feed">
      <FeedList
        posts={posts}
        renderPost={(p) => (
          <PostCard
            authorName={p.authorName}
            voicePart={p.voicePart}
            timestamp="2h"
            prayerRequest={p.postType === 'prayer_request'}
            reactions={p.reactions}
            commentCountLabel={`${p.commentCount} comments`}
          >
            {p.body}
          </PostCard>
        )}
      />
    </View>
  ),
};

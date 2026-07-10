import type { Meta, StoryObj } from '@storybook/react-vite';
import { PostCard } from './PostCard';
import { View } from './tw';

const meta = {
  title: 'Social/PostCard',
  component: PostCard,
  args: {
    authorName: 'Denise Carter',
    voicePart: 'alto' as const,
    timestamp: '3h',
    children: 'What a rehearsal tonight — the new arrangement gave me chills. So proud of this family.',
  },
} satisfies Meta<typeof PostCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <View className="max-w-content-feed p-4">
      <PostCard
        {...args}
        reactions={[
          { key: 'amen', glyph: '🙏', count: 12, reacted: true },
          { key: 'clap', glyph: '👏', count: 8 },
          { key: 'heart', glyph: '♥', count: 21 },
        ]}
        commentCountLabel="6 comments"
      />
    </View>
  ),
};
export const PrayerRequest: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <PostCard
        authorName="Marcus Lee"
        voicePart="bass"
        timestamp="1d"
        prayerRequest
        reactions={[{ key: 'amen', glyph: '🙏', count: 34, reacted: true }]}
        commentCountLabel="12 comments"
      >
        Please keep my grandmother in your prayers this week.
      </PostCard>
    </View>
  ),
};

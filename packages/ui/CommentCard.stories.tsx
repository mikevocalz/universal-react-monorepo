import type { Meta, StoryObj } from '@storybook/react-vite';
import { CommentCard } from './CommentCard';
import { View } from './tw';

const meta = {
  title: 'Social/CommentCard',
  component: CommentCard,
  args: { authorName: 'Andre Bell', timestamp: '2h', children: 'Amen to that!' },
} satisfies Meta<typeof CommentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Thread: Story = {
  render: () => (
    <View className="max-w-content-feed gap-3 p-4">
      <CommentCard authorName="Andre Bell" timestamp="2h">
        That run in measure 32 finally clicked tonight.
      </CommentCard>
      <CommentCard authorName="Denise Carter" timestamp="1h" depth={1} reactions={[{ key: 'clap', glyph: '👏', count: 3 }]}>
        YES — it sounded beautiful from the alto side.
      </CommentCard>
    </View>
  ),
};

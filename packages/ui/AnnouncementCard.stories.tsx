import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnnouncementCard } from './AnnouncementCard';
import { View } from './tw';

const meta = {
  title: 'Cards/AnnouncementCard',
  component: AnnouncementCard,
  args: {
    authorName: 'Chantel Renee Wright',
    authorRole: 'Director',
    timestamp: '2h',
    title: 'Christmas folder is live',
    children: 'All parts for the holiday program are uploaded. Please review your part before Tuesday.',
  },
} satisfies Meta<typeof AnnouncementCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (args) => <View className="max-w-content-feed p-4"><AnnouncementCard {...args} /></View> };
export const Pinned: Story = {
  render: (args) => (
    <View className="max-w-content-feed p-4">
      <AnnouncementCard {...args} pinned />
    </View>
  ),
};

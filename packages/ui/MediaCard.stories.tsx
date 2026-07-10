import type { Meta, StoryObj } from '@storybook/react-vite';
import { MediaCard } from './MediaCard';
import { View } from './tw';

const meta = {
  title: 'Cards/MediaCard',
  component: MediaCard,
  args: { title: 'Easter Concert 2025', metadata: 'Live · Easter 2025 · 12 min' },
} satisfies Meta<typeof MediaCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (args) => <View className="max-w-content-feed p-4"><MediaCard {...args} /></View> };
export const Live: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <MediaCard title="Sunday Service" metadata="Started 8 min ago" live />
    </View>
  ),
};

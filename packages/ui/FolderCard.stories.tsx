import type { Meta, StoryObj } from '@storybook/react-vite';
import { FolderCard } from './FolderCard';
import { View } from './tw';

const meta = {
  title: 'Cards/FolderCard',
  component: FolderCard,
  args: { name: 'Sheet Music', itemCountLabel: '24 items' },
} satisfies Meta<typeof FolderCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tints: Story = {
  render: () => (
    <View className="max-w-content-feed gap-2 p-4">
      <FolderCard name="Sheet Music" itemCountLabel="24 items" />
      <FolderCard name="Practice Tracks" itemCountLabel="61 items" tint="ember" />
      <FolderCard name="Handbooks" itemCountLabel="4 items" tint="neutral" />
    </View>
  ),
};

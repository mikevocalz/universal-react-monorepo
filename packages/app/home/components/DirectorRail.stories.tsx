import type { Meta, StoryObj } from '@storybook/react-vite';
import { DirectorRail } from './DirectorRail';
import { View } from '@sos/ui/tw';

const meta = {
  title: 'Domains/Home/DirectorRail',
  component: DirectorRail,
} satisfies Meta<typeof DirectorRail>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <View className="max-w-content-feed p-4"><DirectorRail /></View>,
};

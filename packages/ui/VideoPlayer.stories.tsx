import type { Meta, StoryObj } from '@storybook/react-vite';
import { VideoPlayer } from './VideoPlayer';
import { View } from './tw';

const meta = {
  title: 'Player/VideoPlayer',
  component: VideoPlayer,
  args: { durationLabel: '12:04' },
} satisfies Meta<typeof VideoPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Poster: Story = { render: (args) => <View className="max-w-content-feed p-4"><VideoPlayer {...args} /></View> };

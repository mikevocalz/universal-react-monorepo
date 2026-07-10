import type { Meta, StoryObj } from '@storybook/react-vite';
import { MiniAudioPlayer } from './MiniAudioPlayer';
import { View } from './tw';

const meta = {
  title: 'Player/MiniAudioPlayer',
  component: MiniAudioPlayer,
  args: {
    title: 'Total Praise',
    subtitle: 'Alto part · 1:24',
    playing: true,
    progress: 0.4,
    onPlayPause: () => {},
  },
} satisfies Meta<typeof MiniAudioPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playing: Story = { render: (args) => <View className="max-w-content-feed"><MiniAudioPlayer {...args} onClose={() => {}} /></View> };
export const Paused: Story = {
  render: (args) => (
    <View className="max-w-content-feed">
      <MiniAudioPlayer {...args} playing={false} progress={0.8} />
    </View>
  ),
};

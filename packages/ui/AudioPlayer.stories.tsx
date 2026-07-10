import type { Meta, StoryObj } from '@storybook/react-vite';
import { AudioPlayer } from './AudioPlayer';
import { View } from './tw';

const meta = {
  title: 'Player/AudioPlayer',
  component: AudioPlayer,
  args: {
    title: 'Total Praise',
    subtitle: 'Richard Smallwood · Alto part',
    playing: true,
    progress: 0.35,
    elapsedLabel: '1:24',
    durationLabel: '3:42',
    onPlayPause: () => {},
  },
} satisfies Meta<typeof AudioPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playing: Story = {
  render: (args) => (
    <View className="max-w-content-detail">
      <AudioPlayer
        {...args}
        onNext={() => {}}
        onPrev={() => {}}
        speedLabel="0.75×"
        partLabel="Alto"
        looping
        onToggleLoop={() => {}}
      />
    </View>
  ),
};
export const Paused: Story = { args: { playing: false } };

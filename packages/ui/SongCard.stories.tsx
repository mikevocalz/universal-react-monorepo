import type { Meta, StoryObj } from '@storybook/react-vite';
import { SongCard } from './SongCard';
import { View } from './tw';

const meta = {
  title: 'Cards/SongCard',
  component: SongCard,
  args: { title: 'Total Praise', metadata: 'E♭ major · 63 bpm · 3:42' },
} satisfies Meta<typeof SongCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Grid: Story = {
  render: () => (
    <View className="max-w-content-detail flex-row gap-4 p-4">
      <View className="flex-1">
        <SongCard title="Total Praise" composer="Richard Smallwood" metadata="E♭ · 63 bpm · 3:42" voicePart="alto" />
      </View>
      <View className="flex-1">
        <SongCard title="Order My Steps" composer="Glenn Burleigh" metadata="A♭ · 72 bpm · 4:10" downloaded />
      </View>
    </View>
  ),
};

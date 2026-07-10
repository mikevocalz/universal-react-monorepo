import type { Meta, StoryObj } from '@storybook/react-vite';
import { RehearsalCard } from './RehearsalCard';
import { View } from './tw';

const meta = {
  title: 'Cards/RehearsalCard',
  component: RehearsalCard,
  args: { title: 'Full choir rehearsal', dateLabel: 'Tue Jul 14', timeLabel: '7:00 PM' },
} satisfies Meta<typeof RehearsalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  render: () => (
    <View className="max-w-content-feed gap-3 p-4">
      <RehearsalCard title="Full choir rehearsal" dateLabel="Tue Jul 14" timeLabel="7:00 PM" venue="Sanctuary" dressCode="All black" attendanceLabel="42 attending" />
      <RehearsalCard title="Sectionals — Altos" dateLabel="Thu Jul 16" timeLabel="6:30 PM" />
    </View>
  ),
};

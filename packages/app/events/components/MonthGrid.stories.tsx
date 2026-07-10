import type { Meta, StoryObj } from '@storybook/react-vite';
import { MonthGrid } from './MonthGrid';
import { View } from '@sos/ui/tw';

const meta = {
  title: 'Domains/Events/MonthGrid',
  component: MonthGrid,
} satisfies Meta<typeof MonthGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const December: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <MonthGrid
        year={2026}
        month={11}
        events={[
          { id: '1', title: 'Holiday Concert', startsAt: '2026-12-14T19:30:00-05:00' },
          { id: '2', title: 'Rehearsal', startsAt: '2026-12-16T19:00:00-05:00' },
          { id: '3', title: 'Christmas Eve service', startsAt: '2026-12-24T22:00:00-05:00' },
        ]}
      />
    </View>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventCard } from './EventCard';
import { View } from './tw';

const meta = {
  title: 'Cards/EventCard',
  component: EventCard,
  args: { title: 'Holiday Concert', day: '14', month: 'DEC' },
} satisfies Meta<typeof EventCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  render: () => (
    <View className="max-w-content-feed gap-3 p-4">
      <EventCard day="14" month="DEC" title="Holiday Concert" venue="Rockport Opera House" timeLabel="Doors 6:30 PM" rsvpLabel="Going" />
      <EventCard day="21" month="DEC" title="Christmas Eve rehearsal" venue="Harlem" timeLabel="7:00 PM" />
    </View>
  ),
};

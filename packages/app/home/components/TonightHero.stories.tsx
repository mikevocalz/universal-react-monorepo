import type { Meta, StoryObj } from '@storybook/react-vite';
import { TonightHero } from './TonightHero';
import { View } from '@sos/ui/tw';

const meta = {
  title: 'Domains/Home/TonightHero',
  component: TonightHero,
} satisfies Meta<typeof TonightHero>;
export default meta;
type Story = StoryObj<typeof meta>;

const event = {
  id: '1',
  title: 'Full choir rehearsal',
  startsAt: '2026-12-14T19:00:00-05:00',
  venue: 'Sanctuary',
  dressCode: 'All black',
};

export const Tonight: Story = {
  render: () => <View className="max-w-content-feed p-4"><TonightHero event={event} /></View>,
};
export const Going: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <TonightHero event={{ ...event, rsvpStatus: 'going' }} />
    </View>
  ),
};
export const Loading: Story = {
  render: () => <View className="max-w-content-feed p-4"><TonightHero loading /></View>,
};
export const NothingTonight: Story = {
  render: () => <View className="max-w-content-feed p-4"><TonightHero event={null} /></View>,
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventDetailView } from './EventDetailView';
import { View } from '@sos/ui/tw';

const meta = {
  title: 'Domains/Events/EventDetailView',
  component: EventDetailView,
} satisfies Meta<typeof EventDetailView>;
export default meta;
type Story = StoryObj<typeof meta>;

const event = {
  id: '1',
  title: 'Holiday Concert',
  startsAt: '2026-12-14T19:30:00-05:00',
  venue: 'Rockport Opera House',
  venueMapUrl: 'https://maps.apple.com/?q=Rockport+Opera+House',
  dressCode: 'Concert black with gold accent',
  arrivalNotes: 'Call time 5:30 PM — warm-ups in the green room',
  requiredMusic: 'Christmas folder, complete',
  directorNotes:
    'This is our night. Watch for the tempo change into the Hallelujah Chorus — ' +
    'we rehearsed it slower; follow my hands, not your memory of the recording.',
  eventType: 'performance' as const,
};

export const Full: Story = {
  render: () => (
    <View className="h-[720px] max-w-content-detail"><EventDetailView event={event} /></View>
  ),
};
export const Going: Story = {
  render: () => (
    <View className="h-[720px] max-w-content-detail">
      <EventDetailView event={{ ...event, rsvpStatus: 'going', checkedIn: true }} />
    </View>
  ),
};
export const Loading: Story = {
  render: () => <View className="max-w-content-detail"><EventDetailView loading /></View>,
};
export const ErrorState: Story = {
  render: () => (
    <View className="max-w-content-detail">
      <EventDetailView error="Network unavailable — check your connection." />
    </View>
  ),
};

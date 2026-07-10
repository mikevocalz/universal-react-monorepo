import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, MemberAvatar } from './Avatar';
import { View } from './tw';

const meta = { title: 'UI/Avatar', component: Avatar, args: { name: 'Chantel Renee Wright' } } satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sizes: Story = {
  render: () => (
    <View className="flex-row items-end gap-3 p-4">
      <Avatar name="Chantel Renee Wright" size="sm" />
      <Avatar name="Chantel Renee Wright" size="md" />
      <Avatar name="Chantel Renee Wright" size="lg" />
      <Avatar name="Chantel Renee Wright" size="xl" />
    </View>
  ),
};
export const VoicePartRings: Story = {
  render: () => (
    <View className="flex-row gap-3 p-4">
      <MemberAvatar name="S P" voicePart="soprano" />
      <MemberAvatar name="A L" voicePart="alto" />
      <MemberAvatar name="T E" voicePart="tenor" />
      <MemberAvatar name="B A" voicePart="bass" />
    </View>
  ),
};

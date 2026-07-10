import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemberCard } from './MemberCard';
import { View } from './tw';

const meta = {
  title: 'Social/MemberCard',
  component: MemberCard,
  args: { name: 'Denise Carter' },
} satisfies Meta<typeof MemberCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Directory: Story = {
  render: () => (
    <View className="max-w-content-feed gap-2 p-4">
      <MemberCard name="Denise Carter" voicePart="alto" role="Section Leader" />
      <MemberCard name="Marcus Lee" voicePart="bass" />
      <MemberCard name="J. R." voicePart="tenor" privacyNote="Contact hidden" />
    </View>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';
import { View } from './tw';

const meta = {
  title: 'UI/Textarea',
  component: Textarea,
  args: { label: 'Bio' },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <View className="max-w-content-form gap-4 p-4">
      <Textarea label="Bio" placeholder="A few words about you" />
      <Textarea label="Notes" hint="Visible to your section leader." placeholder="Notes" />
      <Textarea label="Required" error="This field is required." placeholder="Say something" />
      <Textarea label="Locked" disabled placeholder="Read only" />
    </View>
  ),
};

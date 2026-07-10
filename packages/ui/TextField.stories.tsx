import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField } from './TextField';
import { View } from './tw';

const meta = { title: 'UI/TextField', component: TextField, args: { label: 'Field' } } satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <View className="max-w-content-form gap-4 p-4">
      <TextField label="Full name" placeholder="Your name" />
      <TextField label="Email" placeholder="you@example.com" hint="We never share your email." />
      <TextField label="Phone" placeholder="(555) 555-5555" error="Enter a valid phone number." />
      <TextField label="Locked" placeholder="Read only" disabled />
    </View>
  ),
};

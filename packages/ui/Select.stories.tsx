import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';
import { View } from './tw';

const meta = {
  title: 'UI/Select',
  component: Select,
  args: { label: 'Voice part' },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <View className="max-w-content-form gap-4 p-4">
      <Select label="Voice part" value="alto">
        <option value="soprano">Soprano</option>
        <option value="alto">Alto</option>
        <option value="tenor">Tenor</option>
        <option value="bass">Bass</option>
      </Select>
      <Select label="Section" error="Choose a section." value="">
        <option value="">—</option>
        <option value="alumni">Alumni</option>
      </Select>
      <Select label="Locked" disabled value="alto">
        <option value="alto">Alto</option>
      </Select>
    </View>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Composer } from './Composer';
import { View } from './tw';
import { Text } from './Text';

const meta = {
  title: 'Social/Composer',
  component: Composer,
  args: { value: '', onChangeText: () => {}, onSubmit: () => {} },
} satisfies Meta<typeof Composer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { render: (args) => <View className="max-w-content-feed p-4"><Composer {...args} /></View> };
export const Filled: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <Composer
        value="Rehearsal was incredible tonight."
        onChangeText={() => {}}
        onSubmit={() => {}}
        attachAction={<Text tone="muted">📷</Text>}
      />
    </View>
  ),
};
export const Submitting: Story = {
  render: () => (
    <View className="max-w-content-feed p-4">
      <Composer value="Posting…" onChangeText={() => {}} onSubmit={() => {}} submitting />
    </View>
  ),
};

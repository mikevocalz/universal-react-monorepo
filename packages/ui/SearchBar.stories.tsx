import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchBar } from './SearchBar';
import { View } from './tw';

const meta = {
  title: 'UI/SearchBar',
  component: SearchBar,
  args: { value: '', onChangeText: () => {}, placeholder: 'Search songs, events, members…' },
} satisfies Meta<typeof SearchBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithQuery: Story = { args: { value: 'Total Praise' } };
export const Sized: Story = {
  render: (args) => (
    <View className="max-w-content-form p-4">
      <SearchBar {...args} value="Order My Steps" />
    </View>
  ),
};

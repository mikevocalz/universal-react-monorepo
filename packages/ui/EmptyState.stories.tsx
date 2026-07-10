import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Text } from './Text';
import { Button } from './Button';

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  args: {
    icon: <Text className="text-4xl">♪</Text>,
    title: 'No songs yet',
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
export const WithAction: Story = {
  args: {
    description: 'New music appears here when your director uploads it.',
    action: <Button title="Refresh" variant="outline" size="sm" onPress={() => {}} />,
  },
};

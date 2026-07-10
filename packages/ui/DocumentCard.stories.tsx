import type { Meta, StoryObj } from '@storybook/react-vite';
import { DocumentCard } from './DocumentCard';
import { View } from './tw';

const meta = {
  title: 'Cards/DocumentCard',
  component: DocumentCard,
  args: { name: 'Member Handbook 2026', metadata: 'PDF · 2.4 MB · updated May 3' },
} satisfies Meta<typeof DocumentCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  render: () => (
    <View className="max-w-content-feed gap-2 p-4">
      <DocumentCard name="Member Handbook 2026" metadata="PDF · 2.4 MB · updated May 3" offline />
      <DocumentCard name="Media release form" metadata="PDF · 180 KB" />
    </View>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResourceCard } from './ResourceCard';
import { View } from './tw';

const meta = {
  title: 'Cards/ResourceCard',
  component: ResourceCard,
  args: { glyph: '♪', title: 'Alto part recording', metadata: 'Alto part · 3:42' },
} satisfies Meta<typeof ResourceCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {
  render: () => (
    <View className="max-w-content-feed gap-2 p-4">
      <ResourceCard glyph="♪" title="Alto part recording" metadata="Alto part · 3:42" downloaded />
      <ResourceCard glyph="📄" title="Total Praise — sheet music" metadata="PDF · 8 pages" />
      <ResourceCard glyph="🎬" title="Spring rehearsal video" metadata="Video · 48 min" />
    </View>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReactionBar } from './ReactionBar';

const meta = {
  title: 'Social/ReactionBar',
  component: ReactionBar,
  args: {
    reactions: [
      { key: 'heart', glyph: '♥', count: 12, reacted: true },
      { key: 'pray', glyph: '🙏', count: 5 },
      { key: 'clap', glyph: '👏', count: 3 },
    ],
    onToggle: () => {},
  },
} satisfies Meta<typeof ReactionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoneReacted: Story = {
  args: {
    reactions: [
      { key: 'heart', glyph: '♥', count: 4 },
      { key: 'pray', glyph: '🙏', count: 2 },
    ],
  },
};
export const Single: Story = {
  args: { reactions: [{ key: 'pray', glyph: '🙏', count: 21, reacted: true }] },
};

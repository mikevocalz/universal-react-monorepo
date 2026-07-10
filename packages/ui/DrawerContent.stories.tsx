import type { Meta, StoryObj } from '@storybook/react-vite';
import { DrawerContent } from './DrawerContent';
import { Text } from './tw';

const glyph = (g: string) => <Text className="text-base text-text-muted">{g}</Text>;

const meta = {
  title: 'UI/DrawerContent',
  component: DrawerContent,
  args: {
    name: 'Marian Anderson',
    voicePart: 'alto',
    role: 'Section Leader',
    groups: [
      {
        items: [
          { key: 'home', label: 'Home', icon: glyph('⌂'), active: true },
          { key: 'events', label: 'Events', icon: glyph('♪'), badge: '3' },
          { key: 'media', label: 'Media', icon: glyph('▸') },
        ],
      },
      {
        title: 'Ensemble',
        items: [
          { key: 'members', label: 'Members', icon: glyph('☺') },
          { key: 'repertoire', label: 'Repertoire', icon: glyph('♫') },
        ],
      },
    ],
  },
} satisfies Meta<typeof DrawerContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoBadges: Story = {
  args: { voicePart: undefined, role: undefined },
};

export const WithBadgeOnActive: Story = {
  args: {
    groups: [
      {
        items: [
          { key: 'events', label: 'Events', icon: glyph('♪'), active: true, badge: 'New' },
          { key: 'home', label: 'Home', icon: glyph('⌂') },
        ],
      },
    ],
  },
};

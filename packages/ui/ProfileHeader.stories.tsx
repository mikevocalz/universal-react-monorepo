import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileHeader } from './ProfileHeader';

const meta = {
  title: 'Social/ProfileHeader',
  component: ProfileHeader,
  args: { name: 'Denise Carter' },
} satisfies Meta<typeof ProfileHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {
  args: {
    voicePart: 'alto',
    role: 'Section Leader',
    stats: [
      { label: 'Years', value: '9' },
      { label: 'Attendance', value: '96%' },
      { label: 'Songs learned', value: '48' },
    ],
    bio: 'Alto section leader. Harlem born and raised. Singing with SOS since 2017.',
  },
};

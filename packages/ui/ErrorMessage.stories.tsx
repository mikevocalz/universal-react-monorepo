import type { Meta, StoryObj } from '@storybook/react-vite';
import { ErrorMessage } from './ErrorMessage';

const meta = {
  title: 'UI/ErrorMessage',
  component: ErrorMessage,
  args: { message: 'Something went wrong — try again.' },
} satisfies Meta<typeof ErrorMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Visible: Story = {};
export const Empty: Story = { args: { message: undefined } };

import type { Meta, StoryObj } from '@storybook/react-vite'
import { Circle } from 'lucide-react'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  args: { title: 'No tasks yet' },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Boxed: Story = {
  args: {
    title: 'No tasks yet',
    hint: 'Type below to add your first one.',
    icon: <Circle size={40} strokeWidth={1.4} />,
  },
}
export const Inline: Story = { args: { variant: 'inline', title: 'Nothing due soon.' } }

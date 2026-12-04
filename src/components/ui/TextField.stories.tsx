import type { Meta, StoryObj } from '@storybook/react-vite'
import { CalendarClock, Plus } from 'lucide-react'
import { TextField } from './TextField'

const meta = {
  title: 'UI/TextField',
  component: TextField,
  args: { label: 'Username', placeholder: 'focus' },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithLabelIcon: Story = {
  args: { label: 'Due', type: 'datetime-local', icon: <CalendarClock size={14} /> },
}
export const LargeWithLeadingIcon: Story = {
  args: {
    label: 'Task title',
    labelHidden: true,
    size: 'lg',
    leading: <Plus size={20} />,
    placeholder: 'Add a task',
  },
}
export const NumberWithUnit: Story = {
  args: { label: 'Focus', type: 'number', defaultValue: 25, suffix: 'min' },
}

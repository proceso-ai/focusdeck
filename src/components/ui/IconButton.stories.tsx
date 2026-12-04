import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChevronLeft, Clock, ListTodo, Pencil } from 'lucide-react'
import { IconButton } from './IconButton'

const meta = {
  title: 'UI/IconButton',
  component: IconButton,
  args: { label: 'Previous week', icon: <ChevronLeft size={20} /> },
} satisfies Meta<typeof IconButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Small: Story = { args: { size: 'sm' } }
export const FocusAction: Story = { args: { tone: 'focus', label: 'Start pomodoro', icon: <Clock size={18} /> } }
export const ToggleOn: Story = { args: { pressed: true, label: 'Hide tasks', icon: <ListTodo size={18} /> } }
export const WarningToggleOn: Story = {
  args: { pressed: true, pressedTone: 'warning', label: 'Leave edit mode', icon: <Pencil size={18} /> },
}

import type { Meta, StoryObj } from '@storybook/react-vite'
import { AlertTriangle, CalendarClock, ListChecks, Timer } from 'lucide-react'
import { StatCard } from './StatCard'

const meta = {
  title: 'UI/StatCard',
  component: StatCard,
  args: { title: 'Open tasks', total: 8, caption: '10 in total', icon: <ListChecks size={24} /> },
} satisfies Meta<typeof StatCard>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Info: Story = {
  args: { tone: 'info', title: "Today's events", total: 2, caption: '90 minutes', icon: <CalendarClock size={24} /> },
}
export const Warning: Story = {
  args: { tone: 'warning', title: 'Pomodoros', total: 3, caption: 'Finished today', icon: <Timer size={24} /> },
}
export const Danger: Story = {
  args: { tone: 'danger', title: 'Overdue', total: 1, caption: 'Needs attention', icon: <AlertTriangle size={24} /> },
}

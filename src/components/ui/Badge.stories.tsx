import type { Meta, StoryObj } from '@storybook/react-vite'
import { Repeat } from 'lucide-react'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'Weekly' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Tag: Story = { args: { icon: <Repeat size={11} /> } }
export const Count: Story = { args: { shape: 'count', children: 8 } }
export const Status: Story = { args: { shape: 'status', tone: 'neutral', children: 'Synced' } }
export const StatusLocal: Story = { args: { shape: 'status', tone: 'muted', children: 'Local' } }
export const StatusError: Story = { args: { shape: 'status', tone: 'danger', children: 'Sync failed' } }

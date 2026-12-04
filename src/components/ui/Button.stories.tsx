import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Add task' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const WithIcon: Story = { args: { icon: <Plus size={16} />, children: 'Add' } }
export const Ghost: Story = { args: { variant: 'ghost', children: 'Cancel' } }
export const Focus: Story = { args: { variant: 'focus', children: 'Start focus' } }
export const Danger: Story = { args: { variant: 'danger', icon: <Trash2 size={16} />, children: 'Delete' } }
export const Small: Story = { args: { variant: 'ghost', size: 'sm', children: 'Allow' } }
export const Disabled: Story = { args: { disabled: true } }

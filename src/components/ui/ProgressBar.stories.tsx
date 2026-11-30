import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  args: { value: 40, label: '40% done' },
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Solid: Story = {}
export const Gradient: Story = { args: { variant: 'gradient', value: 70, label: '70% of the longest' } }
export const Empty: Story = { args: { value: 0, label: '0% done' } }

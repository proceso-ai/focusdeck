import type { Meta, StoryObj } from '@storybook/react-vite'
import { Flag } from 'lucide-react'
import { SelectField } from './SelectField'

const meta = {
  title: 'UI/SelectField',
  component: SelectField,
  args: {
    label: 'Priority',
    defaultValue: 'p2',
    options: [
      { value: 'p1', label: 'P1' },
      { value: 'p2', label: 'P2' },
      { value: 'p3', label: 'P3' },
      { value: 'p4', label: 'P4' },
    ],
  },
} satisfies Meta<typeof SelectField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithLabelIcon: Story = { args: { icon: <Flag size={14} /> } }
export const LabelHidden: Story = { args: { labelHidden: true } }

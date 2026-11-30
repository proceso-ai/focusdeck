import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chip } from './Chip'

const meta = {
  title: 'UI/Chip',
  component: Chip,
  args: { children: 'Work', selected: false, color: 'var(--color-project-work)' },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Filter: Story = {}
export const FilterSelected: Story = { args: { selected: true } }
export const FilterAll: Story = { args: { selected: true, color: undefined, children: 'All' } }
export const LegendShown: Story = { args: { variant: 'legend', selected: true } }
export const LegendHidden: Story = { args: { variant: 'legend' } }
export const Choice: Story = { args: { variant: 'choice' } }
export const ChoiceSelected: Story = { args: { variant: 'choice', selected: true } }

import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Repeat } from 'lucide-react'
import { ToggleChip, type ToggleChipProps } from './ToggleChip'

function Demo(props: ToggleChipProps) {
  const [checked, setChecked] = useState(props.checked)
  return <ToggleChip {...props} checked={checked} onChange={setChecked} />
}

const meta = {
  title: 'UI/ToggleChip',
  component: ToggleChip,
  render: (args) => <Demo {...args} />,
  args: { children: 'Repeat weekly', checked: false, onChange: () => {}, icon: <Repeat size={16} /> },
} satisfies Meta<typeof ToggleChip>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { checked: true } }
export const Checkbox: Story = {
  args: { variant: 'checkbox', checked: true, icon: undefined, children: 'Sound' },
}

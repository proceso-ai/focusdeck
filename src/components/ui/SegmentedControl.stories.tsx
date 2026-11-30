import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Calendar, Clock, ListTodo } from 'lucide-react'
import { LOCALE_SHORT_LABELS } from '../../i18n/locales'
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl'

function Demo(props: SegmentedControlProps<string>) {
  const [value, setValue] = useState(props.value)
  return <SegmentedControl {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'UI/SegmentedControl',
  component: SegmentedControl,
  render: (args) => <Demo {...args} />,
  args: {
    label: 'Schedule view',
    value: 'week',
    onChange: () => {},
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
    ],
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Toggle: Story = {}
export const Tabs: Story = {
  args: {
    variant: 'tabs',
    label: 'Sections',
    value: 'tasks',
    options: [
      { value: 'tasks', label: 'Tasks', icon: <ListTodo size={16} /> },
      { value: 'schedule', label: 'Schedule', icon: <Calendar size={16} /> },
      { value: 'timer', label: 'Timer', icon: <Clock size={16} /> },
    ],
  },
}
export const Compact: Story = {
  args: {
    variant: 'compact',
    label: 'Language',
    value: 'en',
    options: [
      { value: 'zh-CN', label: LOCALE_SHORT_LABELS['zh-CN'] },
      { value: 'en', label: LOCALE_SHORT_LABELS.en },
    ],
  },
}

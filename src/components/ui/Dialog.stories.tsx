import type { Meta, StoryObj } from '@storybook/react-vite'
import { Trash2 } from 'lucide-react'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { TextField } from './TextField'

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
  args: {
    title: 'Add event',
    closeLabel: 'Close',
    onClose: () => {},
    children: <TextField label="Event title" labelHidden size="lg" placeholder="Event title" />,
    actions: (
      <>
        <Button variant="ghost">Cancel</Button>
        <Button type="submit">Add event</Button>
      </>
    ),
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Create: Story = {}
export const Edit: Story = {
  args: {
    title: 'Edit event',
    dangerAction: <Button variant="danger" icon={<Trash2 size={16} />}>Delete</Button>,
    actions: (
      <>
        <Button variant="ghost">Cancel</Button>
        <Button type="submit">Save</Button>
      </>
    ),
  },
}

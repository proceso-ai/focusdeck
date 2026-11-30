import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { Card, CardContent, CardHeader } from './Card'

const meta = {
  title: 'UI/Card',
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const WithHeader: Story = {
  render: () => (
    <Card>
      <CardHeader title="Today's timeline" subtitle="Events and due tasks, in time order" />
      <CardContent>Nothing scheduled today.</CardContent>
    </Card>
  ),
}

export const WithAction: Story = {
  render: () => (
    <Card>
      <CardHeader
        title="Due soon"
        subtitle="The next tasks by due date"
        action={<Button variant="ghost">Go to tasks</Button>}
      />
      <CardContent>Nothing due soon.</CardContent>
    </Card>
  ),
}

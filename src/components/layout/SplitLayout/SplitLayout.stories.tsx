import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../ui/Card/Card'
import { SplitLayout } from './SplitLayout'

const meta = {
  title: 'Layout/SplitLayout',
  component: SplitLayout,
  args: {
    children: <Card>Grille de la semaine</Card>,
    side: (
      <Card as="aside">
        <h2>Placer un cours</h2>
      </Card>
    ),
  },
} satisfies Meta<typeof SplitLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

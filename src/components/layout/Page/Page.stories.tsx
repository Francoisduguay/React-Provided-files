import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../ui/Card/Card'
import { PageHeader } from '../PageHeader/PageHeader'
import { Page } from './Page'

const meta = {
  title: 'Layout/Page',
  component: Page,
  args: {
    children: [<PageHeader key="h" title="Volumes horaires" />, <Card key="1">React</Card>, <Card key="2">Java</Card>],
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const FullWidth: Story = {}

export const Narrow: Story = { args: { narrow: true } }

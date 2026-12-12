import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../ui/Button/Button'
import { Select } from '../../ui/Select/Select'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Ma semaine' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithFilter: Story = {
  args: {
    title: 'Volumes horaires',
    children: <Select value="g1" onChange={() => undefined} options={[{ value: 'g1', label: 'TD1' }]} aria-label="Groupe" />,
  },
}

export const WithAction: Story = {
  args: { title: 'Utilisateurs', children: <Button variant="primary">Nouvel utilisateur</Button> },
}

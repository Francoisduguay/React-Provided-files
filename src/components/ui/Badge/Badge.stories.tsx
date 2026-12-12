import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'admin' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Accent: Story = { args: { tone: 'accent' } }

export const Success: Story = { args: { tone: 'success', children: 'actif' } }

export const Warning: Story = { args: { tone: 'warning', children: 'à placer' } }

export const Danger: Story = { args: { tone: 'danger', children: 'désactivé' } }

export const Info: Story = { args: { tone: 'info', children: 'enseignant' } }

/** Le badge prend une marge à gauche quand il suit un texte. */
export const AfterText: Story = {
  render: (args) => (
    <span>
      Admin Démo <Badge {...args} />
    </span>
  ),
  args: { tone: 'accent' },
}

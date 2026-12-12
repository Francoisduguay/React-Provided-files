import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../Stack/Stack'
import { Text } from '../Text/Text'
import { Card } from './Card'

const meta = {
  title: 'UI/Layout/Card',
  component: Card,
  args: { children: <Text>Contenu de la carte</Text> },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Composition habituelle : une carte titrée dont le contenu est empilé. */
export const TitledSection: Story = {
  args: {
    as: 'section',
    children: (
      <Stack>
        <h2>Salles</h2>
        <Text tone="muted" size="small">Aucune salle pour l'instant.</Text>
      </Stack>
    ),
  },
}

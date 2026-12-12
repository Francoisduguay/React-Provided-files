import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Alert } from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { tone: 'error', children: 'Email ou mot de passe incorrect' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const ErrorTone: Story = {}

export const Success: Story = { args: { tone: 'success', children: 'Cours placé.' } }

export const Info: Story = { args: { tone: 'info', children: 'Les données sont enregistrées sur le serveur.' } }

export const Warning: Story = { args: { tone: 'warning', children: 'Reste 6 h à placer.' } }

export const WithAction: Story = {
  args: {
    children: 'Serveur injoignable : vérifiez votre connexion puis réessayez.',
    action: <Button size="small">Réessayer</Button>,
  },
}

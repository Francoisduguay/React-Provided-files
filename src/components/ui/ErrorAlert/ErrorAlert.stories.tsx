import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ErrorAlert } from './ErrorAlert'

const meta = {
  title: 'UI/ErrorAlert',
  component: ErrorAlert,
  args: { error: { message: 'Email ou mot de passe incorrect' } },
} satisfies Meta<typeof ErrorAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Message: Story = {}

/** Erreur 400 de validation : le détail par champ remplace le message générique. */
export const ValidationFields: Story = {
  args: { error: { message: 'Données invalides', fields: { name: 'ne doit pas être vide', capacity: 'doit être compris entre 1 et 1000' } } },
}

/** Échec d'un chargement : l'utilisateur peut relancer la requête. */
export const WithRetry: Story = {
  args: { error: { message: 'Serveur injoignable : vérifiez votre connexion puis réessayez.' }, onRetry: fn() },
}

/** Sans erreur, le composant n'affiche rien. */
export const NoError: Story = { args: { error: null } }

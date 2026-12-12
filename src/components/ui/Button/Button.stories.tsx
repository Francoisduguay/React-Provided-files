import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Ajouter', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Supprimer' } }

export const Ghost: Story = { args: { variant: 'ghost', children: 'Annuler' } }

export const Small: Story = { args: { size: 'small', children: 'Utiliser' } }

export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Placer' } }

/** Bouton à icône seule : `aria-label` obligatoire pour les lecteurs d'écran. */
export const IconOnly: Story = { args: { size: 'small', children: '→', 'aria-label': 'Semaine suivante' } }

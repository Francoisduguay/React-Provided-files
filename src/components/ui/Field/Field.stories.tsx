import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from '../Select/Select'
import { Field } from './Field'

const meta = {
  title: 'UI/Field',
  component: Field,
  args: { label: 'Email', children: <input type="email" defaultValue="admin@example.com" /> },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const TextInput: Story = {}

export const WithHint: Story = {
  args: { label: 'Mot de passe', hint: '8 à 100 caractères', children: <input type="password" /> },
}

export const WithError: Story = {
  args: { label: 'Nom affiché', error: 'ne doit pas être vide', children: <input /> },
}

export const WithSelect: Story = {
  args: {
    label: 'Salle',
    children: <Select value="" onChange={() => undefined} placeholder="—" options={[{ value: 'r1', label: 'Amphi 4 (120 pl.)' }]} />,
  },
}

export const DateTime: Story = {
  args: { label: 'Début', children: <input type="datetime-local" step={900} defaultValue="2026-12-14T09:00" /> },
}

/** Libellé et contrôle sur la même ligne, contrôle non habillé. */
export const Inline: Story = {
  args: { label: 'Capacité', inline: true, children: <input type="number" min={1} defaultValue={30} /> },
}

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select, type SelectProps } from './Select'

const groups = [
  { value: 'g1', label: 'TD1 (28)' },
  { value: 'g2', label: 'TD2 (30)' },
]

/** Garde la valeur choisie dans l'état local pour que la story soit manipulable. */
function Controlled(args: SelectProps) {
  const [value, setValue] = useState(args.value)
  return <Select {...args} value={value} onChange={(v) => { setValue(v); args.onChange(v) }} />
}

const meta = {
  title: 'UI/Select',
  component: Select,
  render: Controlled,
  args: { value: 'g1', options: groups, onChange: fn(), 'aria-label': 'Groupe' },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithPlaceholder: Story = { args: { value: '', placeholder: '— groupe —' } }

export const Empty: Story = { args: { value: '', options: [], placeholder: '—' } }

export const Disabled: Story = { args: { disabled: true } }

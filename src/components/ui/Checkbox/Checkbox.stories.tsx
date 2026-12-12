import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox, type CheckboxProps } from './Checkbox'

function Controlled(args: CheckboxProps) {
  const [checked, setChecked] = useState(args.checked)
  return <Checkbox {...args} checked={checked} onChange={(c) => { setChecked(c); args.onChange(c) }} />
}

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  render: Controlled,
  args: { label: 'Léa Étudiante', checked: false, onChange: fn() },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}

export const Checked: Story = { args: { checked: true } }

export const Disabled: Story = { args: { disabled: true } }

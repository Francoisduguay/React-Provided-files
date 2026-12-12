import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Stack } from './Stack'

const meta = {
  title: 'UI/Layout/Stack',
  component: Stack,
  args: {
    children: [<Button key="1">Premier</Button>, <Button key="2">Deuxième</Button>, <Button key="3">Troisième</Button>],
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}

export const Small: Story = { args: { gap: 'small' } }

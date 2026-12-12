import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta = {
  title: 'UI/Text',
  component: Text,
  args: { children: "Le planning d'une promotion" },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Muted: Story = { args: { as: 'p', tone: 'muted' } }

export const Small: Story = { args: { size: 'small', children: 'Prof. Martin · Salle 201' } }

export const MutedSmall: Story = { args: { tone: 'muted', size: 'small', children: '— 120 places' } }

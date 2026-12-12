import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '../Text/Text'
import { List, type ListProps } from './List'

interface Room {
  id: string
  name: string
  capacity: number
}

const meta: Meta<ListProps<Room>> = {
  title: 'UI/List',
  component: List,
  args: {
    items: [
      { id: '1', name: 'Amphi 4', capacity: 120 },
      { id: '2', name: 'Box 3', capacity: 8 },
      { id: '3', name: 'Salle 201', capacity: 32 },
    ],
    getKey: (r) => r.id,
    renderItem: (r) => <>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></>,
  },
}

export default meta
type Story = StoryObj<ListProps<Room>>

export const Default: Story = {}

export const Empty: Story = { args: { items: [] } }

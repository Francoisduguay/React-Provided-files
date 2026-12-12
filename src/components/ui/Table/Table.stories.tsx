import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Table, type TableColumn, type TableProps } from './Table'

interface Account {
  id: string
  name: string
  email: string
  admin: boolean
}

const rows: Account[] = [
  { id: '1', name: 'Admin Démo', email: 'admin@example.com', admin: true },
  { id: '2', name: 'Prof. Martin', email: 'martin@example.com', admin: false },
  { id: '3', name: 'Léa Étudiante', email: 'lea@example.com', admin: false },
]

const onEdit = fn()

const columns: TableColumn<Account>[] = [
  { key: 'name', header: 'Nom', render: (a) => <>{a.name}{a.admin && <Badge tone="accent">admin</Badge>}</> },
  { key: 'email', header: 'Email', render: (a) => a.email },
  { key: 'actions', render: (a) => <Button size="small" variant="ghost" onClick={() => onEdit(a.id)}>Modifier</Button> },
]

const meta: Meta<TableProps<Account>> = {
  title: 'UI/Table',
  component: Table,
  args: { columns, rows, rowKey: (a) => a.id },
}

export default meta
type Story = StoryObj<TableProps<Account>>

export const Default: Story = {}

export const Compact: Story = { args: { compact: true } }

export const NoRows: Story = { args: { rows: [] } }

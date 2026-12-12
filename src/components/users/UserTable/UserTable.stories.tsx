import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { UserDto } from '../../../api/types'
import { UserTable } from './UserTable'

const user = (id: string, displayName: string, email: string, extra: Partial<UserDto> = {}): UserDto => ({
  id, displayName, email, role: 'USER', enabled: true, createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', ...extra,
})

const users = [
  user('u1', 'Administrateur', 'admin@example.com', { role: 'ADMIN' }),
  user('u2', 'Prof. Martin', 'martin@example.com'),
  user('u3', 'Léa Étudiante', 'lea@example.com'),
  user('u4', 'Ancien compte', 'ancien@example.com', { enabled: false }),
]

const meta = {
  title: 'Users/UserTable',
  component: UserTable,
  args: { users, teacherIds: new Set(['u2']), currentUserId: 'u1', onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof UserTable>

export default meta
type Story = StoryObj<typeof meta>

/** Badges admin / enseignant / désactivé ; l'utilisateur connecté ne peut pas se supprimer. */
export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

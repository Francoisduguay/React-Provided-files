import type { UserDto } from '../../../api/types'
import { Badge } from '../../ui/Badge/Badge'
import { Button } from '../../ui/Button/Button'
import { Row } from '../../ui/Row/Row'
import { Table } from '../../ui/Table/Table'

export interface UserTableProps {
  users: UserDto[]
  /** Identifiants des utilisateurs qui ont le rôle TEACHER. */
  teacherIds: Set<string>
  /** Utilisateur connecté : il ne peut pas supprimer son propre compte. */
  currentUserId?: string
  onEdit: (user: UserDto) => void
  onDelete: (user: UserDto) => void
  /** Désactive les actions (requête en cours). */
  disabled?: boolean
}

/** Tableau des comptes : nom et statuts (admin, enseignant, désactivé), email, actions. */
export function UserTable({ users, teacherIds, currentUserId, onEdit, onDelete, disabled = false }: UserTableProps) {
  return (
    <Table
      rows={users}
      rowKey={(u) => u.id}
      columns={[
        {
          key: 'name',
          header: 'Nom',
          render: (u) => (
            <>
              {u.displayName}
              {u.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
              {teacherIds.has(u.id) && <Badge tone="info">enseignant</Badge>}
              {!u.enabled && <Badge tone="danger">désactivé</Badge>}
            </>
          ),
        },
        { key: 'email', header: 'Email', render: (u) => u.email },
        {
          key: 'actions',
          render: (u) => (
            <Row>
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onEdit(u)} aria-label={`Modifier ${u.displayName}`}>
                Modifier
              </Button>
              <Button variant="danger" size="small" disabled={disabled || u.id === currentUserId} onClick={() => onDelete(u)} aria-label={`Supprimer ${u.displayName}`}>
                Supprimer
              </Button>
            </Row>
          ),
        },
      ]}
    />
  )
}

import { useState } from 'react'
import { TEACHER, timetableApi } from '../api/timetable'
import type { UserDto } from '../api/types'
import { usersApi } from '../api/users'
import { useUser } from '../auth/AuthContext'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { Alert, Card, ErrorAlert, Loader, Pagination, SearchForm, Stack, Text } from '../components/ui'
import { EMPTY_USER, UserForm, UserTable, type UserFormValues } from '../components/users'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'

const PAGE_SIZE = 10

export default function UsersPage() {
  const me = useUser()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<UserDto | null>(null)
  // incrémenté après un enregistrement pour remettre le formulaire à zéro
  const [formVersion, setFormVersion] = useState(0)
  const users = useAsync(() => usersApi.list({ page, size: PAGE_SIZE, search }), [page, search])
  const roles = useAsync(() => timetableApi.roles(), [])
  const teacherIds = new Set((roles.data ?? []).filter((r) => r.role === TEACHER).map((r) => r.userId))
  const action = useAction()

  function edit(user: UserDto | null) {
    setEditing(user)
    setFormVersion((v) => v + 1)
  }

  async function save(values: UserFormValues) {
    const wasTeacher = editing !== null && teacherIds.has(editing.id)
    const ok = await action.run(async () => {
      const { email, displayName, role, enabled, password } = values
      const user = editing ? await usersApi.update(editing.id, { email, displayName, role, enabled }) : await usersApi.create({ email, password, displayName, role })
      if (values.teacher !== wasTeacher) await (values.teacher ? timetableApi.grantTeacher(user.id) : timetableApi.revokeTeacher(user.id))
    }, editing ? 'Utilisateur modifié.' : 'Utilisateur créé.')
    if (ok) {
      edit(null)
      users.reload()
      roles.reload()
    }
  }

  async function remove(user: UserDto) {
    if (!window.confirm(`Supprimer définitivement le compte de ${user.displayName} ?`)) return
    if (!(await action.run(() => usersApi.delete(user.id), 'Utilisateur supprimé.'))) return
    if (editing?.id === user.id) edit(null)
    // dernier élément de la page supprimé : on revient à la page précédente
    if (users.data?.content.length === 1 && page > 0) setPage(page - 1)
    else users.reload()
  }

  function onSearch(term: string) {
    setSearch(term)
    setPage(0)
  }

  const list = users.data?.content
  return (
    <Page>
      <PageHeader title="Utilisateurs">
        <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={onSearch} />
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      {/* les erreurs par champ sont affichées dans le formulaire */}
      <ErrorAlert error={action.error?.fields ? null : action.error} />
      <ErrorAlert error={users.error ?? roles.error} onRetry={users.error ? users.reload : roles.reload} />
      <SplitLayout
        side={
          <Card as="aside">
            <UserForm
              key={`${editing?.id ?? 'new'}-${formVersion}`}
              mode={editing ? 'edit' : 'create'}
              initial={editing ? { ...EMPTY_USER, displayName: editing.displayName, email: editing.email, role: editing.role, enabled: editing.enabled, teacher: teacherIds.has(editing.id) } : EMPTY_USER}
              onSubmit={save}
              onCancel={editing ? () => edit(null) : undefined}
              pending={action.pending}
              fieldErrors={action.error?.fields}
            />
          </Card>
        }
      >
        <Stack>
          {users.loading && !list && <Loader />}
          {list?.length === 0 && <Text as="p" tone="muted">{search ? `Aucun utilisateur ne correspond à « ${search} ».` : 'Aucun utilisateur.'}</Text>}
          {list && list.length > 0 && (
            <Card>
              <UserTable users={list} teacherIds={teacherIds} currentUserId={me.id} onEdit={edit} onDelete={remove} disabled={action.pending} />
            </Card>
          )}
          <Pagination page={page} totalPages={users.data?.totalPages ?? 0} onChange={setPage} />
        </Stack>
      </SplitLayout>
    </Page>
  )
}

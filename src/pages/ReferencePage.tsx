import { useState } from 'react'
import { timetableApi } from '../api/timetable'
import { Page } from '../components/layout'
import { Alert, Button, Card, Checkbox, ErrorAlert, Field, Grid, List, Row, Select, Stack, Text } from '../components/ui'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'

export default function ReferencePage() {
  const refs = useAsync(() => Promise.all([timetableApi.rooms(), timetableApi.groups(), timetableApi.subjects(), timetableApi.listPeople(true)]), [])
  const [rooms = [], groups = [], subjects = [], people = []] = refs.data ?? []
  const [room, setRoom] = useState({ name: '', capacity: 30 })
  const [group, setGroup] = useState({ name: '', size: 30, studentIds: [] as string[] })
  const [subject, setSubject] = useState({ name: '', plannedHours: 20, groupId: '' })
  const action = useAction()

  async function create(request: () => Promise<unknown>, done: string) {
    if (await action.run(request, done)) refs.reload()
  }

  return (
    <Page>
      <h1>Référentiel</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={refs.error} onRetry={refs.reload} />
      <Grid>
        <Card as="section">
          <Stack>
            <h2>Salles</h2>
            <List items={rooms} getKey={(r) => r.id} renderItem={(r) => <>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></>} />
            <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
            <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
            <Button disabled={action.pending} onClick={() => create(() => timetableApi.createRoom(room), 'Salle ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Groupes</h2>
            <List items={groups} getKey={(g) => g.id} renderItem={(g) => <>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></>} />
            <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
            <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
            <Row>
              {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
            </Row>
            <Button disabled={action.pending} onClick={() => create(() => timetableApi.createGroup(group), 'Groupe ajouté.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Matières</h2>
            <List items={subjects} getKey={(s) => s.id} renderItem={(s) => <>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></>} />
            <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
            <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
            <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
            <Button disabled={action.pending || !subject.groupId} onClick={() => create(() => timetableApi.createSubject(subject), 'Matière ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}

import { useEffect, useState } from 'react'
import { Page } from '../components/layout'
import { Alert, Button, Card, Checkbox, Field, Grid, Row, Select, Stack, Text } from '../components/ui'
import { mockApi, type ApiError, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'

type Person = UserSummary & { teacher: boolean }

export default function ReferencePage() {
  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [subjects, setSubjects] = useState<SubjectDto[]>([])
  const [people, setPeople] = useState<Person[]>([])
  const [room, setRoom] = useState({ name: '', capacity: 30 })
  const [group, setGroup] = useState({ name: '', size: 30, studentIds: [] as string[] })
  const [subject, setSubject] = useState({ name: '', plannedHours: 20, groupId: '' })
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.listRooms().then(setRooms).catch(() => setRooms([]))
    mockApi.listGroups().then(setGroups).catch(() => setGroups([]))
    mockApi.listSubjects().then(setSubjects).catch(() => setSubjects([]))
    mockApi.people().then(setPeople).catch(() => setPeople([]))
  }, [reload])

  async function run(action: () => Promise<unknown>, done: string) {
    setError(null)
    setMessage(null)
    try {
      await action()
      setMessage(done)
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <Page>
      <h1>Référentiel</h1>
      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <Grid>
        <Card as="section">
          <Stack>
            <h2>Salles</h2>
            <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <Text tone="muted" size="small">— {r.capacity} places</Text></li>)}</ul>
            <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
            <Field inline label="Capacité"><input type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></Field>
            <Button onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Groupes</h2>
            <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <Text tone="muted" size="small">— effectif {g.size}, {g.enrolled} inscrits</Text></li>)}</ul>
            <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
            <Field inline label="Effectif"><input type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></Field>
            <Row>
              {people.filter((p) => !p.teacher).map((p) => <Checkbox key={p.id} label={p.displayName} checked={group.studentIds.includes(p.id)} onChange={(checked) => setGroup({ ...group, studentIds: checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} />)}
            </Row>
            <Button onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</Button>
          </Stack>
        </Card>
        <Card as="section">
          <Stack>
            <h2>Matières</h2>
            <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <Text tone="muted" size="small">— {s.groupName}, {s.plannedHours} h</Text></li>)}</ul>
            <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
            <Field inline label="Heures prévues"><input type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></Field>
            <Select value={subject.groupId} onChange={(groupId) => setSubject({ ...subject, groupId })} placeholder="— groupe —" options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
            <Button onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</Button>
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}

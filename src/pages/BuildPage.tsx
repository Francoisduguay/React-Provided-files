import { useEffect, useRef, useState } from 'react'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { Alert, Button, Card, Field, Row, Select, Stack } from '../components/ui'
import { isoWeekOf, mockApi, mondayOf, type ApiError, type CheckDto, type CourseDto, type GroupDto, type RoomDto, type SubjectDto, type UserSummary } from '../mocks/api'
import { WeekGrid, WeekNav } from './MyWeekPage'

const local = (iso: string) => {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function BuildPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date(Date.now() + 7 * 86_400_000)))
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [groupId, setGroupId] = useState('')
  const [subjects, setSubjects] = useState<SubjectDto[]>([])
  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [teachers, setTeachers] = useState<UserSummary[]>([])
  const [list, setList] = useState<CourseDto[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subjectId: '', teacherId: '', roomId: '', start: '', end: '' })
  const [check, setCheck] = useState<CheckDto | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const ticket = useRef(0)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setGroupId((id) => id || g[0]?.id || '') }).catch(() => setGroups([]))
    mockApi.listRooms().then(setRooms).catch(() => setRooms([]))
    mockApi.people().then((p) => setTeachers(p.filter((x) => x.teacher))).catch(() => setTeachers([]))
  }, [])

  useEffect(() => {
    if (!groupId) return
    mockApi.listSubjects(groupId).then(setSubjects).catch(() => setSubjects([]))
    mockApi.week(week, { groupId }).then(setList).catch(() => setList([]))
  }, [groupId, week, reload])

  useEffect(() => {
    const d = new Date(mondayOf(week).getTime() + 9 * 3_600_000)
    setForm((f) => (f.start ? f : { ...f, start: local(d.toISOString()), end: local(new Date(d.getTime() + 2 * 3_600_000).toISOString()) }))
  }, [week])

  // vérification en direct (debounce 300 ms, réponses obsolètes ignorées)
  useEffect(() => {
    const { subjectId, teacherId, roomId, start, end } = form
    if (!subjectId || !teacherId || !roomId || !start || !end) {
      setCheck(null)
      return
    }
    const mine = ++ticket.current
    const timer = setTimeout(() => {
      mockApi.check({ subjectId, teacherId, roomId, start: new Date(start).toISOString(), end: new Date(end).toISOString() }, editing ?? undefined)
        .then((r) => { if (mine === ticket.current) { setCheck(r); setFormError(null) } })
        .catch((e: ApiError) => { if (mine === ticket.current) { setCheck(null); setFormError(e.fields ? Object.values(e.fields).join(' · ') : e.message) } })
    }, 300)
    return () => clearTimeout(timer)
  }, [form, editing])

  async function save() {
    setMessage(null)
    const req = { ...form, start: new Date(form.start).toISOString(), end: new Date(form.end).toISOString() }
    try {
      await (editing ? mockApi.updateCourse(editing, req) : mockApi.createCourse(req))
      setMessage(editing ? 'Cours déplacé.' : 'Cours placé.')
      setEditing(null)
      setReload((n) => n + 1)
    } catch (e) {
      setFormError((e as ApiError).message)
    }
  }

  async function remove() {
    if (!editing) return
    try {
      await mockApi.deleteCourse(editing)
      setMessage('Cours supprimé.')
      setEditing(null)
      setReload((n) => n + 1)
    } catch (e) {
      setFormError((e as ApiError).message)
    }
  }

  function select(c: CourseDto) {
    setEditing(c.id)
    setForm({ subjectId: c.subjectId, teacherId: c.teacherId, roomId: c.roomId, start: local(c.start), end: local(c.end) })
  }

  return (
    <Page>
      <PageHeader title="Construction">
        <Row>
          <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
          <WeekNav week={week} setWeek={setWeek} />
        </Row>
      </PageHeader>
      {message && <Alert tone="success">{message}</Alert>}
      <SplitLayout
        side={
          <Card as="aside">
            <Stack>
              <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
              <Field label="Matière"><Select value={form.subjectId} onChange={(subjectId) => setForm({ ...form, subjectId })} placeholder="—" options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.plannedHours} h)` }))} /></Field>
              <Field label="Enseignant"><Select value={form.teacherId} onChange={(teacherId) => setForm({ ...form, teacherId })} placeholder="—" options={teachers.map((t) => ({ value: t.id, label: t.displayName }))} /></Field>
              <Field label="Salle"><Select value={form.roomId} onChange={(roomId) => setForm({ ...form, roomId })} placeholder="—" options={rooms.map((r) => ({ value: r.id, label: `${r.name} (${r.capacity} pl.)` }))} /></Field>
              <Field label="Début"><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
              <Field label="Fin"><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
              <div aria-live="polite">
                {formError && <Alert tone="error">{formError}</Alert>}
                {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : (
                  <ul className="conflicts">{check.conflicts.map((c) => <li key={c.code}><strong>{c.code}</strong> — {c.message}</li>)}</ul>
                ))}
              </div>
              <Button variant="primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
              {editing && (
                <Row>
                  <Button variant="danger" size="small" onClick={remove}>Supprimer</Button>
                  <Button variant="ghost" size="small" onClick={() => setEditing(null)}>Annuler</Button>
                </Row>
              )}
            </Stack>
          </Card>
        }
      >
        <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
      </SplitLayout>
    </Page>
  )
}

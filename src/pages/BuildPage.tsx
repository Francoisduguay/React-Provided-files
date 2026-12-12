import { useEffect, useRef, useState } from 'react'
import { asApiError } from '../api/errors'
import { timetableApi, type CheckDto, type CourseDto } from '../api/timetable'
import type { ApiError } from '../api/types'
import { Page, PageHeader, SplitLayout } from '../components/layout'
import { ConflictList, WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Button, Card, ErrorAlert, Field, Row, Select, Stack } from '../components/ui'
import { useAction } from '../hooks/useAction'
import { useAsync } from '../hooks/useAsync'
import { isoWeekOf, mondayOf, toLocalInput } from '../utils/dates'

export default function BuildPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date(Date.now() + 7 * 86_400_000)))
  const [groupId, setGroupId] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ subjectId: '', teacherId: '', roomId: '', start: '', end: '' })
  const [check, setCheck] = useState<CheckDto | null>(null)
  const [checkError, setCheckError] = useState<ApiError | null>(null)
  const action = useAction()
  const ticket = useRef(0)

  const refs = useAsync(() => Promise.all([timetableApi.groups(), timetableApi.rooms(), timetableApi.listPeople(true)]), [])
  const [groups = [], rooms = [], people = []] = refs.data ?? []
  const teachers = people.filter((p) => p.teacher)
  const selected = groupId || groups[0]?.id || ''
  const plan = useAsync(() => (selected ? Promise.all([timetableApi.subjects(selected), timetableApi.week(week, { groupId: selected })]) : null), [selected, week])
  const [subjects = [], list = []] = plan.data ?? []

  useEffect(() => {
    const d = new Date(mondayOf(week).getTime() + 9 * 3_600_000)
    setForm((f) => (f.start ? f : { ...f, start: toLocalInput(d.toISOString()), end: toLocalInput(new Date(d.getTime() + 2 * 3_600_000).toISOString()) }))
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
      timetableApi.check({ subjectId, teacherId, roomId, start: new Date(start).toISOString(), end: new Date(end).toISOString() }, editing ?? undefined)
        .then((r) => { if (mine === ticket.current) { setCheck(r); setCheckError(null) } })
        .catch((e: unknown) => { if (mine === ticket.current) { setCheck(null); setCheckError(asApiError(e)) } })
    }, 300)
    return () => clearTimeout(timer)
  }, [form, editing])

  async function save() {
    const req = { ...form, start: new Date(form.start).toISOString(), end: new Date(form.end).toISOString() }
    const ok = await action.run(() => (editing ? timetableApi.updateCourse(editing, req) : timetableApi.createCourse(req)), editing ? 'Cours déplacé.' : 'Cours placé.')
    if (ok) {
      setEditing(null)
      plan.reload()
    }
  }

  async function remove() {
    if (!editing || !window.confirm('Supprimer ce cours ?')) return
    if (await action.run(() => timetableApi.deleteCourse(editing), 'Cours supprimé.')) {
      setEditing(null)
      plan.reload()
    }
  }

  function select(c: CourseDto) {
    setEditing(c.id)
    setForm({ subjectId: c.subjectId, teacherId: c.teacherId, roomId: c.roomId, start: toLocalInput(c.start), end: toLocalInput(c.end) })
  }

  return (
    <Page>
      <PageHeader title="Construction">
        <Row>
          <Select value={selected} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: `${g.name} (${g.size})` }))} aria-label="Groupe" />
          <WeekNav week={week} onChange={setWeek} />
        </Row>
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={refs.error ?? plan.error} onRetry={refs.error ? refs.reload : plan.reload} />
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
                <ErrorAlert error={checkError ?? action.error} />
                {check && (check.ok ? <Alert tone="success">✓ Aucun conflit</Alert> : <ConflictList conflicts={check.conflicts} />)}
              </div>
              <Button variant="primary" disabled={!check?.ok || action.pending} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</Button>
              {editing && (
                <Row>
                  <Button variant="danger" size="small" disabled={action.pending} onClick={remove}>Supprimer</Button>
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

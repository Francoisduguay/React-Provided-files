import { useEffect, useRef, useState } from 'react'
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
    <div className="stack">
      <div className="page-header">
        <h1>Construction</h1>
        <div className="row">
          <select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Groupe">{groups.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.size})</option>)}</select>
          <WeekNav week={week} setWeek={setWeek} />
        </div>
      </div>
      {message && <div className="alert alert--success">{message}</div>}
      <div className="build-layout">
        <WeekGrid week={week} courses={list} onSelect={select} label={(c) => `${c.teacherName} · ${c.roomName}`} />
        <aside className="card stack">
          <h2>{editing ? 'Modifier le cours' : 'Placer un cours'}</h2>
          <label className="field"><span>Matière</span><select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">—</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.plannedHours} h)</option>)}</select></label>
          <label className="field"><span>Enseignant</span><select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}><option value="">—</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.displayName}</option>)}</select></label>
          <label className="field"><span>Salle</span><select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}><option value="">—</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.capacity} pl.)</option>)}</select></label>
          <label className="field"><span>Début</span><input type="datetime-local" step={900} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
          <label className="field"><span>Fin</span><input type="datetime-local" step={900} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
          <div aria-live="polite">
            {formError && <div className="alert alert--error">{formError}</div>}
            {check && (check.ok ? <div className="alert alert--success">✓ Aucun conflit</div> : (
              <ul className="conflicts">{check.conflicts.map((c) => <li key={c.code}><strong>{c.code}</strong> — {c.message}</li>)}</ul>
            ))}
          </div>
          <button className="btn btn--primary" disabled={!check?.ok} onClick={save}>{editing ? 'Déplacer' : 'Placer'}</button>
          {editing && (
            <div className="row">
              <button className="btn btn--danger btn--small" onClick={remove}>Supprimer</button>
              <button className="btn btn--ghost btn--small" onClick={() => setEditing(null)}>Annuler</button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

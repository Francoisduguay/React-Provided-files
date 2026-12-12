import { useEffect, useState } from 'react'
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
    <div className="stack">
      <h1>Référentiel</h1>
      {message && <div className="alert alert--success">{message}</div>}
      {error && <div className="alert alert--error">{error}</div>}
      <div className="grid grid--3">
        <section className="card stack">
          <h2>Salles</h2>
          <ul className="plain-list">{rooms.map((r) => <li key={r.id}>{r.name} <span className="small muted">— {r.capacity} places</span></li>)}</ul>
          <input placeholder="Nom" value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} aria-label="Nom de la salle" />
          <label className="field--inline">Capacité <input className="small-input" type="number" min={1} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: Number(e.target.value) })} /></label>
          <button className="btn" onClick={() => run(() => mockApi.createRoom(room.name, room.capacity), 'Salle ajoutée.')}>Ajouter</button>
        </section>
        <section className="card stack">
          <h2>Groupes</h2>
          <ul className="plain-list">{groups.map((g) => <li key={g.id}>{g.name} <span className="small muted">— effectif {g.size}, {g.enrolled} inscrits</span></li>)}</ul>
          <input placeholder="Nom" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} aria-label="Nom du groupe" />
          <label className="field--inline">Effectif <input className="small-input" type="number" min={1} value={group.size} onChange={(e) => setGroup({ ...group, size: Number(e.target.value) })} /></label>
          <div className="row row--wrap">
            {people.filter((p) => !p.teacher).map((p) => <label key={p.id} className="field--inline"><input type="checkbox" checked={group.studentIds.includes(p.id)} onChange={(e) => setGroup({ ...group, studentIds: e.target.checked ? [...group.studentIds, p.id] : group.studentIds.filter((x) => x !== p.id) })} /> {p.displayName}</label>)}
          </div>
          <button className="btn" onClick={() => run(() => mockApi.createGroup(group.name, group.size, group.studentIds), 'Groupe ajouté.')}>Ajouter</button>
        </section>
        <section className="card stack">
          <h2>Matières</h2>
          <ul className="plain-list">{subjects.map((s) => <li key={s.id}>{s.name} <span className="small muted">— {s.groupName}, {s.plannedHours} h</span></li>)}</ul>
          <input placeholder="Nom" value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} aria-label="Nom de la matière" />
          <label className="field--inline">Heures prévues <input className="small-input" type="number" min={1} value={subject.plannedHours} onChange={(e) => setSubject({ ...subject, plannedHours: Number(e.target.value) })} /></label>
          <select value={subject.groupId} onChange={(e) => setSubject({ ...subject, groupId: e.target.value })} aria-label="Groupe"><option value="">— groupe —</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
          <button className="btn" onClick={() => run(() => mockApi.createSubject(subject.name, subject.plannedHours, subject.groupId), 'Matière ajoutée.')}>Ajouter</button>
        </section>
      </div>
    </div>
  )
}

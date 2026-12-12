import { useEffect, useState } from 'react'
import { Alert } from '../components/ui'
import { isoWeekOf, mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
import { WeekGrid, WeekNav } from './MyWeekPage'

type Kind = 'groupId' | 'teacherId' | 'roomId'

export default function ViewPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const [kind, setKind] = useState<Kind>('groupId')
  const [target, setTarget] = useState('')
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [rooms, setRooms] = useState<RoomDto[]>([])
  const [teachers, setTeachers] = useState<UserSummary[]>([])
  const [list, setList] = useState<CourseDto[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setTarget((t) => t || g[0]?.id || '') }).catch(() => setGroups([]))
    mockApi.listRooms().then(setRooms).catch(() => setRooms([]))
    mockApi.people().then((p) => setTeachers(p.filter((x) => x.teacher))).catch(() => setTeachers([]))
  }, [])

  useEffect(() => {
    if (target) mockApi.week(week, { [kind]: target }).then(setList).catch((e: ApiError) => setError(e.message))
  }, [week, kind, target])

  const options = kind === 'groupId' ? groups.map((g) => [g.id, g.name]) : kind === 'roomId' ? rooms.map((r) => [r.id, r.name]) : teachers.map((t) => [t.id, t.displayName])

  function changeKind(k: Kind) {
    setKind(k)
    const first = k === 'groupId' ? groups[0]?.id : k === 'roomId' ? rooms[0]?.id : teachers[0]?.id
    setTarget(first ?? '')
  }

  return (
    <div className="stack">
      <div className="page-header">
        <h1>Consulter</h1>
        <WeekNav week={week} setWeek={setWeek} />
      </div>
      <div className="row">
        <select value={kind} onChange={(e) => changeKind(e.target.value as Kind)} aria-label="Vue">
          <option value="groupId">Par groupe</option>
          <option value="teacherId">Par enseignant</option>
          <option value="roomId">Par salle</option>
        </select>
        <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Sélection">{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
    </div>
  )
}

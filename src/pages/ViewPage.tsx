import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Row, Select } from '../components/ui'
import { mockApi, type ApiError, type CourseDto, type GroupDto, type RoomDto, type UserSummary } from '../mocks/api'
import { isoWeekOf } from '../utils/dates'

type Kind = 'groupId' | 'teacherId' | 'roomId'

const KINDS = [
  { value: 'groupId', label: 'Par groupe' },
  { value: 'teacherId', label: 'Par enseignant' },
  { value: 'roomId', label: 'Par salle' },
]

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

  const options = kind === 'groupId' ? groups.map((g) => ({ value: g.id, label: g.name })) : kind === 'roomId' ? rooms.map((r) => ({ value: r.id, label: r.name })) : teachers.map((t) => ({ value: t.id, label: t.displayName }))

  function changeKind(k: Kind) {
    setKind(k)
    const first = k === 'groupId' ? groups[0]?.id : k === 'roomId' ? rooms[0]?.id : teachers[0]?.id
    setTarget(first ?? '')
  }

  return (
    <Page>
      <PageHeader title="Consulter">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      <Row>
        <Select value={kind} onChange={(v) => changeKind(v as Kind)} options={KINDS} aria-label="Vue" />
        <Select value={target} onChange={setTarget} options={options} aria-label="Sélection" />
      </Row>
      {error && <Alert tone="error">{error}</Alert>}
      <WeekGrid week={week} courses={list} label={(c) => kind === 'groupId' ? `${c.teacherName} · ${c.roomName}` : kind === 'roomId' ? `${c.groupName} · ${c.teacherName}` : `${c.groupName} · ${c.roomName}`} />
    </Page>
  )
}

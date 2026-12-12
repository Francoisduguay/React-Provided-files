import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { Alert, Loader, Text } from '../components/ui'
import { mockApi, type ApiError, type CourseDto } from '../mocks/api'
import { isoWeekOf } from '../utils/dates'

export default function MyWeekPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const [list, setList] = useState<CourseDto[] | null>(null)
  const [teacher, setTeacher] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.myRoles().then((r) => setTeacher(r.includes('TEACHER'))).catch(() => setTeacher(false))
  }, [])

  useEffect(() => {
    mockApi.myWeek(week).then(setList).catch((e: ApiError) => setError(e.message))
  }, [week])

  return (
    <Page>
      <PageHeader title="Ma semaine">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      {error && <Alert tone="error">{error}</Alert>}
      {!list ? <Loader /> : (
        <>
          {list.length === 0 && <Text as="p" tone="muted">Aucun cours cette semaine.</Text>}
          <WeekGrid week={week} courses={list} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
        </>
      )}
    </Page>
  )
}

import { useState } from 'react'
import { timetableApi, TEACHER } from '../api/timetable'
import { Page, PageHeader } from '../components/layout'
import { WeekGrid, WeekNav } from '../components/timetable'
import { ErrorAlert, Loader, Text } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { isoWeekOf } from '../utils/dates'

export default function MyWeekPage() {
  const [week, setWeek] = useState(isoWeekOf(new Date()))
  const roles = useAsync(() => timetableApi.myRoles(), [])
  const courses = useAsync(() => timetableApi.myWeek(week), [week])
  const teacher = roles.data?.includes(TEACHER) ?? false

  return (
    <Page>
      <PageHeader title="Ma semaine">
        <WeekNav week={week} onChange={setWeek} />
      </PageHeader>
      <ErrorAlert error={courses.error} onRetry={courses.reload} />
      {courses.loading && !courses.data && <Loader />}
      {courses.data && (
        <>
          {courses.data.length === 0 && <Text as="p" tone="muted">Aucun cours cette semaine.</Text>}
          <WeekGrid week={week} courses={courses.data} label={(c) => (teacher ? `${c.groupName} · ${c.roomName}` : `${c.teacherName} · ${c.roomName}`)} />
        </>
      )}
    </Page>
  )
}

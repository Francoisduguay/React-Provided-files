import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { HoursCard } from '../components/timetable'
import { Alert, Loader, Select } from '../components/ui'
import { mockApi, type ApiError, type GroupDto, type HoursDto } from '../mocks/api'

export default function HoursPage() {
  const [groups, setGroups] = useState<GroupDto[]>([])
  const [groupId, setGroupId] = useState('')
  const [list, setList] = useState<HoursDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.listGroups().then((g) => { setGroups(g); setGroupId((id) => id || g[0]?.id || '') }).catch(() => setGroups([]))
  }, [])

  useEffect(() => {
    if (groupId) mockApi.hours(groupId).then(setList).catch((e: ApiError) => setError(e.message))
  }, [groupId])

  return (
    <Page narrow>
      <PageHeader title="Volumes horaires">
        <Select value={groupId} onChange={setGroupId} options={groups.map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
      </PageHeader>
      {error && <Alert tone="error">{error}</Alert>}
      {!list ? <Loader /> : list.map((h) => <HoursCard key={h.subjectId} hours={h} />)}
    </Page>
  )
}

import { useState } from 'react'
import { timetableApi } from '../api/timetable'
import { Page, PageHeader } from '../components/layout'
import { HoursCard } from '../components/timetable'
import { ErrorAlert, Loader, Select, Text } from '../components/ui'
import { useAsync } from '../hooks/useAsync'

export default function HoursPage() {
  const groups = useAsync(() => timetableApi.groups(), [])
  const [groupId, setGroupId] = useState('')
  const selected = groupId || groups.data?.[0]?.id || ''
  const hours = useAsync(() => (selected ? timetableApi.hours(selected) : null), [selected])

  return (
    <Page narrow>
      <PageHeader title="Volumes horaires">
        <Select value={selected} onChange={setGroupId} options={(groups.data ?? []).map((g) => ({ value: g.id, label: g.name }))} aria-label="Groupe" />
      </PageHeader>
      <ErrorAlert error={groups.error ?? hours.error} onRetry={groups.error ? groups.reload : hours.reload} />
      {(groups.loading || hours.loading) && !hours.data && <Loader />}
      {groups.data?.length === 0 && <Text as="p" tone="muted">Aucun groupe pour l'instant : un administrateur peut en créer dans le Référentiel.</Text>}
      {hours.data?.length === 0 && <Text as="p" tone="muted">Aucune matière pour ce groupe.</Text>}
      {hours.data?.map((h) => <HoursCard key={h.subjectId} hours={h} />)}
    </Page>
  )
}

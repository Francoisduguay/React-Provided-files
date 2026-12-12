import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { Alert, Card, Loader, ProgressBar, Row, Select, Stack, Text } from '../components/ui'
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
      {!list ? <Loader /> : list.map((h) => (
        <Card key={h.subjectId}>
          <Stack gap="small">
            <Row justify="between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></Row>
            <ProgressBar label={`Réalisé : ${h.doneHours} h`} value={h.doneHours} max={h.plannedHours} />
            <ProgressBar label="Planifié :" tone="accent" value={h.scheduledHours} max={h.plannedHours} />
            {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
          </Stack>
        </Card>
      ))}
    </Page>
  )
}

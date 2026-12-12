import { useEffect, useState } from 'react'
import { Alert, Loader, Text } from '../components/ui'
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
    <div className="narrow-page stack">
      <div className="page-header">
        <h1>Volumes horaires</h1>
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label="Groupe">{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {!list ? <Loader /> : list.map((h) => (
        <div key={h.subjectId} className="card stack stack--small">
          <div className="row row--between"><strong>{h.subjectName}</strong><span>{h.scheduledHours} h planifiées / {h.plannedHours} h prévues</span></div>
          <label className="small">Réalisé : {h.doneHours} h <progress className="hours-bar" value={h.doneHours} max={h.plannedHours} /></label>
          <label className="small">Planifié : <progress className="hours-bar hours-bar--planned" value={h.scheduledHours} max={h.plannedHours} /></label>
          {h.scheduledHours < h.plannedHours && <Text tone="muted" size="small">Reste {h.plannedHours - h.scheduledHours} h à placer.</Text>}
        </div>
      ))}
    </div>
  )
}

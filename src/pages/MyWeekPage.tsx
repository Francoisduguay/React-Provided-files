import { useEffect, useState } from 'react'
import { Page, PageHeader } from '../components/layout'
import { Alert, Button, Loader, Row, Text } from '../components/ui'
import { isoWeekOf, mockApi, mondayOf, shiftWeek, type ApiError, type CourseDto } from '../mocks/api'

const FIRST_HOUR = 8
const LAST_HOUR = 20
const SLOT_PX = 12 // un quart d'heure

/** Grille lundi → samedi, 8 h → 20 h ; chaque cours est positionné selon son début et sa durée. */
export function WeekGrid({ week, courses, onSelect, label }: { week: string; courses: CourseDto[]; onSelect?: (c: CourseDto) => void; label: (c: CourseDto) => string }) {
  const monday = mondayOf(week)
  const days = Array.from({ length: 6 }, (_, i) => new Date(monday.getTime() + i * 86_400_000))
  const quarters = (LAST_HOUR - FIRST_HOUR) * 4
  const quarterOf = (iso: string) => {
    const d = new Date(iso)
    return (d.getHours() - FIRST_HOUR) * 4 + Math.round(d.getMinutes() / 15)
  }
  return (
    <div className="week-grid" role="table" aria-label={`Semaine ${week}`}>
      <div className="week-grid__hours" aria-hidden="true">
        {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => <span key={i} className={`week-grid__hour week-grid__hour--${i}`}>{FIRST_HOUR + i} h</span>)}
      </div>
      {days.map((d) => {
        const list = courses.filter((c) => new Date(c.start).toDateString() === d.toDateString())
        return (
          <div key={d.toISOString()} className="week-grid__day" role="rowgroup">
            <div className="week-grid__title" role="columnheader">{d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
            <div className={`week-grid__body week-grid__body--${quarters}`}>
              {list.map((c) => {
                const top = quarterOf(c.start)
                const span = quarterOf(c.end) - top
                const text = `${label(c)} — ${new Date(c.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} à ${new Date(c.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                return (
                  <button key={c.id} role="row" type="button" className={`course course--top-${top} course--span-${span}${c.past ? ' course--past' : ''}`} onClick={() => onSelect?.(c)} aria-label={text} title={text}>
                    <strong>{c.subjectName}</strong>
                    <Text size="small">{label(c)}</Text>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function WeekNav({ week, setWeek }: { week: string; setWeek: (w: string) => void }) {
  return (
    <Row>
      <Button size="small" onClick={() => setWeek(shiftWeek(week, -1))} aria-label="Semaine précédente">←</Button>
      <strong>{week} · {mondayOf(week).toLocaleDateString('fr-FR')}</strong>
      <Button size="small" onClick={() => setWeek(shiftWeek(week, 1))} aria-label="Semaine suivante">→</Button>
      <Button variant="ghost" size="small" onClick={() => setWeek(isoWeekOf(new Date()))}>Aujourd'hui</Button>
    </Row>
  )
}

export const SLOT_HEIGHT = SLOT_PX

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
        <WeekNav week={week} setWeek={setWeek} />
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

import { isoWeekOf, mondayOf, shiftWeek } from '../../../utils/dates'
import { Button } from '../../ui/Button/Button'
import { Row } from '../../ui/Row/Row'

export interface WeekNavProps {
  /** Semaine ISO affichée (AAAA-Www). */
  week: string
  /** Reçoit la nouvelle semaine (précédente, suivante ou courante). */
  onChange: (week: string) => void
}

/** Navigation de semaine en semaine : précédente, suivante, retour à la semaine courante. */
export function WeekNav({ week, onChange }: WeekNavProps) {
  return (
    <Row>
      <Button size="small" onClick={() => onChange(shiftWeek(week, -1))} aria-label="Semaine précédente">
        ←
      </Button>
      <strong>
        {week} · {mondayOf(week).toLocaleDateString('fr-FR')}
      </strong>
      <Button size="small" onClick={() => onChange(shiftWeek(week, 1))} aria-label="Semaine suivante">
        →
      </Button>
      <Button variant="ghost" size="small" onClick={() => onChange(isoWeekOf(new Date()))}>
        Aujourd'hui
      </Button>
    </Row>
  )
}

import type { CourseDto } from '../../../api/timetable'
import { mondayOf } from '../../../utils/dates'
import { CourseSlot } from './CourseSlot'
import { FIRST_HOUR, LAST_HOUR } from './grid'
import './WeekGrid.scss'

export interface WeekGridProps {
  /** Semaine ISO affichée (AAAA-Www). */
  week: string
  /** Cours de la semaine : chacun est placé dans la colonne de son jour, selon son début et sa durée. */
  courses: CourseDto[]
  /** Texte secondaire d'un cours, selon le point de vue (enseignant · salle, groupe · salle…). */
  label: (course: CourseDto) => string
  /** Clic sur un cours (sélection pour modification). */
  onSelect?: (course: CourseDto) => void
}

/** Grille de la semaine, du lundi au samedi, de 8 h à 20 h. */
export function WeekGrid({ week, courses, label, onSelect }: WeekGridProps) {
  const monday = mondayOf(week)
  const days = Array.from({ length: 6 }, (_, i) => new Date(monday.getTime() + i * 86_400_000))
  return (
    <div className="week-grid" role="table" aria-label={`Semaine ${week}`}>
      <div className="week-grid__hours" aria-hidden="true">
        {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => (
          <span key={i} className={`week-grid__hour week-grid__hour--${i}`}>
            {FIRST_HOUR + i} h
          </span>
        ))}
      </div>
      {days.map((d) => (
        <div key={d.toISOString()} className="week-grid__day" role="rowgroup">
          <div className="week-grid__title" role="columnheader">
            {d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
          </div>
          <div className="week-grid__body">
            {courses
              .filter((c) => new Date(c.start).toDateString() === d.toDateString())
              .map((c) => (
                <CourseSlot key={c.id} course={c} label={label(c)} onSelect={onSelect} />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}

import type { CourseDto } from '../../../api/timetable'
import { formatTime } from '../../../utils/dates'
import { cx } from '../../../utils/cx'
import { Text } from '../../ui/Text/Text'
import { quarterOf } from './grid'
import './CourseSlot.scss'

export interface CourseSlotProps {
  course: CourseDto
  /** Texte secondaire (enseignant · salle, groupe · salle…). */
  label: string
  onSelect?: (course: CourseDto) => void
}

/**
 * Un cours dans une colonne de WeekGrid : position et hauteur selon son début et sa durée,
 * grisé s'il est passé. À placer dans un conteneur positionné (la colonne du jour).
 */
export function CourseSlot({ course, label, onSelect }: CourseSlotProps) {
  const top = quarterOf(course.start)
  const span = quarterOf(course.end) - top
  const text = `${label} — ${formatTime(course.start)} à ${formatTime(course.end)}`
  return (
    <button
      role="row"
      type="button"
      className={cx('course', `course--top-${top}`, `course--span-${span}`, course.past && 'course--past')}
      onClick={() => onSelect?.(course)}
      aria-label={text}
      title={text}
    >
      <strong>{course.subjectName}</strong>
      <Text size="small">{label}</Text>
    </button>
  )
}

// Données d'exemple pour les stories des composants métier (dates fixes : semaine 2026-W50).
import type { CourseDto, HoursDto } from '../../api/timetable'

const course = (id: string, subjectName: string, day: number, start: string, end: string, past = false): CourseDto => ({
  id,
  subjectId: `s-${subjectName}`,
  subjectName,
  groupId: 'g-td1',
  groupName: 'TD1',
  teacherId: 'u-martin',
  teacherName: 'Prof. Martin',
  roomId: 'r-201',
  roomName: 'Salle 201',
  start: `2026-12-${String(7 + day).padStart(2, '0')}T${start}:00`,
  end: `2026-12-${String(7 + day).padStart(2, '0')}T${end}:00`,
  past,
})

export const WEEK = '2026-W50'

export const COURSES: CourseDto[] = [
  course('c1', 'React', 0, '09:00', '12:00', true),
  course('c2', 'Java', 1, '14:00', '17:00'),
  course('c3', 'React', 2, '09:00', '11:30'),
  course('c4', 'Anglais', 3, '08:00', '08:30'),
  course('c5', 'Projet', 4, '16:00', '20:00'),
]

export const HOURS: HoursDto = { subjectId: 's-react', subjectName: 'React', plannedHours: 24, scheduledHours: 18, doneHours: 6 }

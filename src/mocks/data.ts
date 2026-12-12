// Données de démonstration, chargées en mémoire au démarrage de l'application.
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  { id: 'u-admin', email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN', enabled: true, note: 'construit l\'emploi du temps' },
  { id: 'u-martin', email: 'martin@example.com', password: 'martin123', displayName: 'Prof. Martin', role: 'USER', enabled: true, note: 'TEACHER, React' },
  { id: 'u-leroy', email: 'leroy@example.com', password: 'leroy123', displayName: 'Prof. Leroy', role: 'USER', enabled: true, note: 'TEACHER, Java' },
  { id: 'u-lea', email: 'lea@example.com', password: 'lea123', displayName: 'Léa Étudiante', role: 'USER', enabled: true, note: 'groupe TD1' },
]

// ---------- Emploi du temps ----------

export interface RoomRecord { id: string; name: string; capacity: number }
export interface GroupRecord { id: string; name: string; size: number; studentIds: string[] }
export interface SubjectRecord { id: string; name: string; plannedHours: number; groupId: string }
export interface CourseRecord { id: string; subjectId: string; groupId: string; teacherId: string; roomId: string; start: string; end: string }

/** Rôles propres à l'application (table timetable_roles côté API). */
export const appRoles: Record<string, string[]> = { 'u-martin': ['TEACHER'], 'u-leroy': ['TEACHER'] }

export const rooms: RoomRecord[] = [
  { id: 'r-amphi', name: 'Amphi 4', capacity: 120 },
  { id: 'r-201', name: 'Salle 201', capacity: 32 },
  { id: 'r-box', name: 'Box 3', capacity: 8 },
]

export const groups: GroupRecord[] = [
  { id: 'g-td1', name: 'TD1', size: 28, studentIds: ['u-lea'] },
  { id: 'g-td2', name: 'TD2', size: 30, studentIds: [] },
]

export const subjects: SubjectRecord[] = [
  { id: 's-react-1', name: 'React', plannedHours: 24, groupId: 'g-td1' },
  { id: 's-java-1', name: 'Java', plannedHours: 18, groupId: 'g-td1' },
  { id: 's-react-2', name: 'React', plannedHours: 24, groupId: 'g-td2' },
]

/** Lundi de la semaine courante à `hour` heures + `days` jours. */
const at = (days: number, hour: number, minute = 0) => {
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + days)
  return d.toISOString()
}

export const courses: CourseRecord[] = [
  { id: 'c1', subjectId: 's-react-1', groupId: 'g-td1', teacherId: 'u-martin', roomId: 'r-201', start: at(0, 9), end: at(0, 12) },
  { id: 'c2', subjectId: 's-java-1', groupId: 'g-td1', teacherId: 'u-leroy', roomId: 'r-201', start: at(1, 14), end: at(1, 17) },
  { id: 'c3', subjectId: 's-react-2', groupId: 'g-td2', teacherId: 'u-martin', roomId: 'r-amphi', start: at(2, 9), end: at(2, 11, 30) },
  { id: 'c4', subjectId: 's-react-1', groupId: 'g-td1', teacherId: 'u-martin', roomId: 'r-201', start: at(3, 10), end: at(3, 12) },
  { id: 'c5', subjectId: 's-react-1', groupId: 'g-td1', teacherId: 'u-martin', roomId: 'r-201', start: at(7, 9), end: at(7, 12) },
]

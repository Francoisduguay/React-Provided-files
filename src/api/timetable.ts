// Endpoints /api/timetable/** (tag « Emploi du temps » dans Swagger).
import { http } from './client'
import type { UserSummary } from './types'

export interface RoomDto { id: string; name: string; capacity: number }
export interface GroupDto { id: string; name: string; size: number; enrolled: number }
export interface SubjectDto { id: string; name: string; plannedHours: number; groupId: string; groupName: string }
export interface CourseDto { id: string; subjectId: string; subjectName: string; groupId: string; groupName: string; teacherId: string; teacherName: string; roomId: string; roomName: string; start: string; end: string; past: boolean }
export interface ConflictDto { code: string; message: string }
export interface CheckDto { ok: boolean; conflicts: ConflictDto[] }
export interface HoursDto { subjectId: string; subjectName: string; plannedHours: number; scheduledHours: number; doneHours: number }
export interface RoleDto { userId: string; displayName: string; role: string }

export interface RoomRequest { name: string; capacity: number }
export interface GroupRequest { name: string; size: number; studentIds: string[] }
export interface SubjectRequest { name: string; plannedHours: number; groupId: string }
/** Début et fin en ISO 8601 ; de 8 h à 20 h (heure de Paris), en quarts d'heure, 30 min à 4 h. */
export interface CourseRequest { subjectId: string; teacherId: string; roomId: string; start: string; end: string }

/** Exactement un filtre. */
export type WeekFilter = { groupId: string } | { teacherId: string } | { roomId: string }

/** Utilisateur actif ; `teacher` vaut undefined quand on ne peut pas le savoir (voir listPeople). */
export interface Person extends UserSummary {
  teacher?: boolean
}

export const TEACHER = 'TEACHER'
const BASE = '/api/timetable'
const id = (value: string) => encodeURIComponent(value)

export const timetableApi = {
  myRoles: () => http.get<string[]>(`${BASE}/me/roles`),
  week: (week: string, filter: WeekFilter) => http.get<CourseDto[]>(`${BASE}/week`, { week, ...filter }),
  myWeek: (week: string) => http.get<CourseDto[]>(`${BASE}/me`, { week }),

  /** Vérifie un cours candidat sans l'enregistrer ; `excludeId` : cours en cours de déplacement. ADMIN. */
  check: (req: CourseRequest, excludeId?: string) => http.post<CheckDto>(`${BASE}/courses/check`, req, { excludeId }),
  createCourse: (req: CourseRequest) => http.post<CourseDto>(`${BASE}/courses`, req),
  updateCourse: (courseId: string, req: CourseRequest) => http.put<CourseDto>(`${BASE}/courses/${id(courseId)}`, req),
  deleteCourse: (courseId: string) => http.delete(`${BASE}/courses/${id(courseId)}`),

  hours: (groupId: string) => http.get<HoursDto[]>(`${BASE}/hours`, { groupId }),
  rooms: () => http.get<RoomDto[]>(`${BASE}/rooms`),
  createRoom: (req: RoomRequest) => http.post<RoomDto>(`${BASE}/rooms`, req),
  groups: () => http.get<GroupDto[]>(`${BASE}/groups`),
  createGroup: (req: GroupRequest) => http.post<GroupDto>(`${BASE}/groups`, req),
  subjects: (groupId?: string) => http.get<SubjectDto[]>(`${BASE}/subjects`, { groupId }),
  createSubject: (req: SubjectRequest) => http.post<SubjectDto>(`${BASE}/subjects`, req),

  /** Rôles propres à l'application (TEACHER). ADMIN. */
  roles: () => http.get<RoleDto[]>(`${BASE}/admin/roles`),
  /** Donne le rôle TEACHER (idempotent). ADMIN. */
  grantTeacher: (userId: string) => http.put<RoleDto>(`${BASE}/admin/roles/${id(userId)}`, { role: TEACHER }),
  /** Retire le rôle TEACHER. ADMIN. */
  revokeTeacher: (userId: string) => http.delete(`${BASE}/admin/roles/${id(userId)}`, { role: TEACHER }),

  /**
   * Utilisateurs actifs. /people ne dit pas qui enseigne : seul un ADMIN peut lire les rôles
   * (/admin/roles). Pour les autres, `teacher` reste undefined (inconnu).
   */
  listPeople: async (withRoles: boolean): Promise<Person[]> => {
    const [people, roles] = await Promise.all([
      http.get<UserSummary[]>(`${BASE}/people`),
      withRoles ? timetableApi.roles() : Promise.resolve(null),
    ])
    if (!roles) return people
    const teachers = new Set(roles.filter((r) => r.role === TEACHER).map((r) => r.userId))
    return people.map((p) => ({ ...p, teacher: teachers.has(p.id) }))
  },
}

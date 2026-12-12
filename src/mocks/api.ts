// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

// ---------- types communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return { accessToken: `mock-access-${u.id}`, refreshToken: `mock-refresh-${u.id}`, expiresIn: 900, user: toUserDto(u) }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

const authApi = { login, me, logout, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound; void forbidden; void conflict; void invalid; void paginate; void nowIso; void todayIso
void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { appRoles, courses, groups, rooms, subjects, type CourseRecord, type GroupRecord, type SubjectRecord } from './data'

export interface RoomDto { id: string; name: string; capacity: number }
export interface GroupDto { id: string; name: string; size: number; enrolled: number }
export interface SubjectDto { id: string; name: string; plannedHours: number; groupId: string; groupName: string }
export interface CourseRequest { subjectId: string; teacherId: string; roomId: string; start: string; end: string }
export interface CourseDto { id: string; subjectId: string; subjectName: string; groupId: string; groupName: string; teacherId: string; teacherName: string; roomId: string; roomName: string; start: string; end: string; past: boolean }
export interface ConflictDto { code: string; message: string }
export interface CheckDto { ok: boolean; conflicts: ConflictDto[] }
export interface HoursDto { subjectId: string; subjectName: string; plannedHours: number; scheduledHours: number; doneHours: number }

// ---------- semaines ISO (AAAA-Www), identiques à IsoWeeks ----------

export function isoWeekOf(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export function mondayOf(week: string): Date {
  const m = /^(\d{4})-W(\d{2})$/.exec(week)
  if (!m) invalid('week', 'doit respecter le format AAAA-Www (ex. 2026-W48)')
  const [, y, w] = m!
  const jan4 = new Date(Number(y), 0, 4)
  const monday = new Date(jan4)
  monday.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (Number(w) - 1) * 7)
  monday.setHours(0, 0, 0, 0)
  return monday
}

export const shiftWeek = (week: string, n: number) => isoWeekOf(new Date(mondayOf(week).getTime() + n * 7 * 86_400_000 + 3_600_000 * 12))

// ---------- règles (identiques à TimetableService) ----------

const isTeacher = (id: string) => (appRoles[id] ?? []).includes('TEACHER')
const minutes = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / 60_000
const findSubject = (id: string) => subjects.find((s) => s.id === id) ?? notFound('Matière')
const findGroup = (id: string) => groups.find((g) => g.id === id) ?? notFound('Groupe')
const findRoom = (id: string) => rooms.find((r) => r.id === id) ?? notFound('Salle')
const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
const describe = (c: CourseRecord) => `${findSubject(c.subjectId).name} (${hhmm(c.start)}–${hhmm(c.end)})`

/** De 8 h à 20 h, le même jour, en quarts d'heure, 30 min à 4 h (400). */
function validateSlot(start: string, end: string) {
  const s = new Date(start)
  const e = new Date(end)
  const d = minutes(start, end)
  const fields: Record<string, string> = {}
  if (Number.isNaN(s.getTime())) fields.start = 'date invalide'
  else if (s.getMinutes() % 15 || s.getSeconds()) fields.start = "en quarts d'heure (ex. 9:00, 9:15)"
  else if (s.getHours() < 8) fields.start = 'pas avant 8 h'
  if (Number.isNaN(e.getTime())) fields.end = 'date invalide'
  else if (e.getMinutes() % 15 || e.getSeconds()) fields.end = "en quarts d'heure (ex. 10:30)"
  else if (!(d >= 30 && d <= 240)) fields.end = 'un cours dure de 30 min à 4 h'
  else if (s.toDateString() !== e.toDateString()) fields.end = 'le cours se termine le jour où il commence'
  else if (e.getHours() * 60 + e.getMinutes() > 20 * 60) fields.end = 'pas après 20 h'
  if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
}

function conflicts(req: CourseRequest, excludeId?: string): ConflictDto[] {
  validateSlot(req.start, req.end)
  const s = findSubject(req.subjectId)
  const g = findGroup(s.groupId)
  const room = findRoom(req.roomId)
  if (!isTeacher(req.teacherId)) invalid('teacherId', "l'enseignant doit avoir le rôle TEACHER")
  const start = new Date(req.start).toISOString()
  const end = new Date(req.end).toISOString()
  const out: ConflictDto[] = []
  if (start < nowIso()) out.push({ code: 'COURSE_IN_PAST', message: 'Le créneau est déjà passé' })
  const overlapping = courses.filter((c) => c.id !== excludeId && c.start < end && c.end > start)
  const r = overlapping.find((c) => c.roomId === room.id)
  if (r) out.push({ code: 'ROOM_CONFLICT', message: `La salle ${room.name} est occupée par ${describe(r)}` })
  const t = overlapping.find((c) => c.teacherId === req.teacherId)
  if (t) out.push({ code: 'TEACHER_CONFLICT', message: `${nameOf(req.teacherId)} enseigne déjà : ${describe(t)}` })
  const gr = overlapping.find((c) => c.groupId === g.id)
  if (gr) out.push({ code: 'GROUP_CONFLICT', message: `Le groupe ${g.name} a déjà cours : ${describe(gr)}` })
  if (room.capacity < g.size) out.push({ code: 'ROOM_TOO_SMALL', message: `La salle ${room.name} (${room.capacity} places) est trop petite pour ${g.size} étudiants` })
  const planned = courses.filter((c) => c.subjectId === s.id && c.id !== excludeId).reduce((n, c) => n + minutes(c.start, c.end), 0)
  if (planned + minutes(start, end) > s.plannedHours * 60) out.push({ code: 'HOURS_EXCEEDED', message: `Volume dépassé pour ${s.name} : ${planned / 60} h déjà planifiées sur ${s.plannedHours} h` })
  return out
}

function weekCourses(week: string) {
  const from = mondayOf(week).toISOString()
  const to = new Date(mondayOf(week).getTime() + 7 * 86_400_000).toISOString()
  return courses.filter((c) => c.start < to && c.end > from).sort((a, b) => a.start.localeCompare(b.start))
}

const courseDto = (c: CourseRecord): CourseDto => ({ ...c, subjectName: findSubject(c.subjectId).name, groupName: findGroup(c.groupId).name, teacherName: nameOf(c.teacherId), roomName: findRoom(c.roomId).name, past: c.start <= nowIso() })
const groupDto = (g: GroupRecord): GroupDto => ({ id: g.id, name: g.name, size: g.size, enrolled: g.studentIds.length })
const subjectDto = (s: SubjectRecord): SubjectDto => ({ ...s, groupName: findGroup(s.groupId).name })

function notPast(id: string) {
  const c = courses.find((x) => x.id === id) ?? notFound('Cours')
  if (c.start <= nowIso()) conflict('COURSE_IN_PAST', 'Un cours passé ne peut plus être modifié ni supprimé')
  return c
}

function place(c: CourseRecord, req: CourseRequest) {
  const found = conflicts(req, c.id)
  if (found.length) conflict(found[0].code, found[0].message)
  Object.assign(c, { subjectId: req.subjectId, groupId: findSubject(req.subjectId).groupId, teacherId: req.teacherId, roomId: req.roomId, start: new Date(req.start).toISOString(), end: new Date(req.end).toISOString() })
}

// ---------- endpoints ----------

/** GET /api/timetable/me/roles */
function myRoles(): Promise<string[]> {
  return call('/api/timetable/me/roles', () => (isAdmin(currentUser()) || isTeacher(currentUser().id) ? ['TEACHER'] : []))
}

/** GET /api/timetable/week?week=&groupId=|teacherId=|roomId= */
function week(w: string, filter: { groupId?: string; teacherId?: string; roomId?: string }): Promise<CourseDto[]> {
  return call('/api/timetable/week', () => {
    if ([filter.groupId, filter.teacherId, filter.roomId].filter(Boolean).length !== 1) invalid('groupId', 'indiquer exactement un filtre : groupId, teacherId ou roomId')
    return weekCourses(w).filter((c) => (!filter.groupId || c.groupId === filter.groupId) && (!filter.teacherId || c.teacherId === filter.teacherId) && (!filter.roomId || c.roomId === filter.roomId)).map(courseDto)
  })
}

/** GET /api/timetable/me?week= */
function myWeek(w: string): Promise<CourseDto[]> {
  return call('/api/timetable/me', () => {
    const me = currentUser()
    if (isTeacher(me.id)) return weekCourses(w).filter((c) => c.teacherId === me.id).map(courseDto)
    const g = groups.find((x) => x.studentIds.includes(me.id))
    return g ? weekCourses(w).filter((c) => c.groupId === g.id).map(courseDto) : []
  })
}

/** POST /api/timetable/courses/check — ADMIN */
function check(req: CourseRequest, excludeId?: string): Promise<CheckDto> {
  return call('/api/timetable/courses/check', () => {
    requireAdmin()
    const list = conflicts(req, excludeId)
    return { ok: list.length === 0, conflicts: list }
  })
}

/** POST /api/timetable/courses — ADMIN */
function createCourse(req: CourseRequest): Promise<CourseDto> {
  return call('/api/timetable/courses', () => {
    requireAdmin()
    const c: CourseRecord = { id: uuid(), subjectId: '', groupId: '', teacherId: '', roomId: '', start: '', end: '' }
    place(c, req)
    courses.push(c)
    return courseDto(c)
  })
}

/** PUT /api/timetable/courses/{id} — ADMIN */
function updateCourse(id: string, req: CourseRequest): Promise<CourseDto> {
  return call(`/api/timetable/courses/${id}`, () => {
    requireAdmin()
    const c = notPast(id)
    place(c, req)
    return courseDto(c)
  })
}

/** DELETE /api/timetable/courses/{id} — ADMIN */
function deleteCourse(id: string): Promise<void> {
  return call(`/api/timetable/courses/${id}`, () => {
    requireAdmin()
    courses.splice(courses.indexOf(notPast(id)), 1)
  })
}

/** GET /api/timetable/hours?groupId= */
function hours(groupId: string): Promise<HoursDto[]> {
  return call('/api/timetable/hours', () => {
    findGroup(groupId)
    const now = nowIso()
    return subjects.filter((s) => s.groupId === groupId).sort((a, b) => a.name.localeCompare(b.name)).map((s) => {
      const cs = courses.filter((c) => c.subjectId === s.id)
      return { subjectId: s.id, subjectName: s.name, plannedHours: s.plannedHours, scheduledHours: cs.reduce((n, c) => n + minutes(c.start, c.end), 0) / 60, doneHours: cs.filter((c) => c.end <= now).reduce((n, c) => n + minutes(c.start, c.end), 0) / 60 }
    })
  })
}

/** GET /api/timetable/rooms */
function listRooms(): Promise<RoomDto[]> {
  return call('/api/timetable/rooms', () => [...rooms].sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ ...r })))
}

/** POST /api/timetable/rooms — ADMIN */
function createRoom(name: string, capacity: number): Promise<RoomDto> {
  return call('/api/timetable/rooms', () => {
    requireAdmin()
    if (!name.trim()) invalid('name', 'ne doit pas être vide')
    if (!(capacity >= 1 && capacity <= 1000)) invalid('capacity', 'doit être compris entre 1 et 1000')
    if (rooms.some((r) => r.name.toLowerCase() === name.trim().toLowerCase())) conflict('ROOM_EXISTS', 'Une salle porte déjà ce nom')
    const r = { id: uuid(), name: name.trim(), capacity }
    rooms.push(r)
    return { ...r }
  })
}

/** GET /api/timetable/groups */
function listGroups(): Promise<GroupDto[]> {
  return call('/api/timetable/groups', () => [...groups].sort((a, b) => a.name.localeCompare(b.name)).map(groupDto))
}

/** POST /api/timetable/groups — ADMIN */
function createGroup(name: string, size: number, studentIds: string[]): Promise<GroupDto> {
  return call('/api/timetable/groups', () => {
    requireAdmin()
    if (!name.trim()) invalid('name', 'ne doit pas être vide')
    if (size < studentIds.length) invalid('size', `inférieur au nombre d'étudiants inscrits (${studentIds.length})`)
    if (groups.some((g) => g.name.toLowerCase() === name.trim().toLowerCase())) conflict('GROUP_EXISTS', 'Un groupe porte déjà ce nom')
    studentIds.forEach((s, i) => groups.some((g) => g.studentIds.includes(s)) && invalid(`studentIds[${i}]`, `${nameOf(s)} est déjà dans un groupe`))
    const g: GroupRecord = { id: uuid(), name: name.trim(), size, studentIds: [...studentIds] }
    groups.push(g)
    return groupDto(g)
  })
}

/** GET /api/timetable/subjects?groupId= */
function listSubjects(groupId?: string): Promise<SubjectDto[]> {
  return call('/api/timetable/subjects', () => subjects.filter((s) => !groupId || s.groupId === groupId).sort((a, b) => a.name.localeCompare(b.name)).map(subjectDto))
}

/** POST /api/timetable/subjects — ADMIN */
function createSubject(name: string, plannedHours: number, groupId: string): Promise<SubjectDto> {
  return call('/api/timetable/subjects', () => {
    requireAdmin()
    findGroup(groupId)
    if (!name.trim()) invalid('name', 'ne doit pas être vide')
    if (!(plannedHours >= 1 && plannedHours <= 500)) invalid('plannedHours', 'doit être compris entre 1 et 500')
    if (subjects.some((s) => s.groupId === groupId && s.name.toLowerCase() === name.trim().toLowerCase())) conflict('SUBJECT_EXISTS', 'Cette matière existe déjà pour ce groupe')
    const s: SubjectRecord = { id: uuid(), name: name.trim(), plannedHours, groupId }
    subjects.push(s)
    return subjectDto(s)
  })
}

/** GET /api/timetable/people */
function people(): Promise<(UserSummary & { teacher: boolean })[]> {
  return call('/api/timetable/people', () => users.filter((u) => u.enabled).map((u) => ({ ...summary(u.id), teacher: isTeacher(u.id) })))
}

export const mockApi = { ...authApi, myRoles, week, myWeek, check, createCourse, updateCourse, deleteCourse, hours, listRooms, createRoom, listGroups, createGroup, listSubjects, createSubject, people }

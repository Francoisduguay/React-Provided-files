// Endpoints /api/users/** (tag « Users » dans Swagger) — ADMIN uniquement.
import { http } from './client'
import type { ApiError, Page, Role, UserDto } from './types'

export interface CreateUserRequest {
  email: string
  /** 8 à 100 caractères. */
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

const id = (value: string) => encodeURIComponent(value)

export const usersApi = {
  /** Page d'utilisateurs triés par nom ; `search` filtre sur l'email ou le nom. */
  list: (params: { page: number; size: number; search?: string }) => http.get<Page<UserDto>>('/api/users', params),
  /** 409 EMAIL_ALREADY_USED. */
  create: (req: CreateUserRequest) => http.post<UserDto>('/api/users', req),
  /** 409 LAST_ADMIN_REQUIRED (dernier admin actif), EMAIL_ALREADY_USED. */
  update: (userId: string, req: UpdateUserRequest) => http.put<UserDto>(`/api/users/${id(userId)}`, req),
  /** 409 LAST_ADMIN_REQUIRED, ou CONFLICT si l'utilisateur est encore référencé (cours…). */
  delete: (userId: string) =>
    http.delete(`/api/users/${id(userId)}`).catch((e: ApiError) => {
      // CONFLICT = contrainte d'intégrité : le message générique du backend est remplacé par une consigne utile.
      throw e.code === 'CONFLICT' ? { ...e, message: "Ce compte est encore utilisé (cours de l'emploi du temps…) : désactivez-le plutôt que de le supprimer." } : e
    }),
}

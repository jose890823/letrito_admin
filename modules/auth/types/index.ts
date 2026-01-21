/**
 * Tipos para el módulo de autenticación
 */

export type UserRole = 'client' | 'admin' | 'super_admin'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string
  roles: UserRole[]
  /** @deprecated Usar 'roles' en su lugar. Retorna el rol principal para compatibilidad */
  role?: UserRole
  emailVerified: boolean
  phoneVerified: boolean
  isActive: boolean
  profilePhotoUrl?: string
  dateOfBirth?: string
  identificationNumber?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

/**
 * Helper para verificar si un usuario tiene un rol específico
 */
export function userHasRole(user: User | null, role: UserRole): boolean {
  if (!user) return false
  return user.roles?.includes(role) ?? user.role === role
}

/**
 * Helper para verificar si un usuario tiene alguno de los roles especificados
 */
export function userHasAnyRole(user: User | null, roles: UserRole[]): boolean {
  if (!user) return false
  return roles.some(role => userHasRole(user, role))
}

/**
 * Helper para verificar si el usuario es admin o super_admin
 */
export function userIsAdmin(user: User | null): boolean {
  return userHasAnyRole(user, ['admin', 'super_admin'])
}

/**
 * Helper para verificar si el usuario es super_admin
 */
export function userIsSuperAdmin(user: User | null): boolean {
  return userHasRole(user, 'super_admin')
}

export interface LoginDto {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  data: {
    accessToken: string
    refreshToken: string
    user: User
  }
  message: string
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  loading: boolean
}

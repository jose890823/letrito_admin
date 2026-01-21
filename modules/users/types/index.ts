/**
 * Tipos para el módulo de usuarios
 */

export type UserRole = 'client' | 'admin' | 'super_admin'

export type SubscriptionPlan = 'free' | 'creator' | 'pro'

export type SubscriptionStatus = 'active' | 'trial' | 'none' | 'pending_payment' | 'cancelled' | 'suspended' | 'expired' | 'past_due'

export interface UserSubscriptionInfo {
  plan: SubscriptionPlan
  planName: string
  dailyLimit: number
  status: SubscriptionStatus
  trialDaysRemaining?: number
}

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
  /** Indica si es un usuario del sistema (no se puede eliminar desde la UI) */
  isSystemUser?: boolean
  profilePhotoUrl?: string
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
  /** Info de suscripción (solo disponible con endpoint all-with-plans) */
  subscription?: UserSubscriptionInfo
}

export interface CreateUserDto {
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
  // Nota: roles e isActive no son aceptados por el endpoint /auth/register
  // El backend asigna automáticamente roles: ['client'] e isActive: true
  roles?: UserRole[]
  /** @deprecated Usar 'roles' en su lugar */
  role?: UserRole
  isActive?: boolean
}

export interface UpdateUserDto {
  email?: string
  password?: string
  firstName?: string
  lastName?: string
  phone?: string
  roles?: UserRole[]
  /** @deprecated Usar 'roles' en su lugar */
  role?: UserRole
  isActive?: boolean
  emailVerified?: boolean
  phoneVerified?: boolean
}

export interface UserFilters {
  search?: string
  role?: string
  isActive?: boolean
  page?: number
  limit?: number
  excludeSuperAdmin?: boolean
}

export interface UserListResponse {
  success: boolean
  data: {
    users: User[]
    total: number
    page: number
    limit: number
  }
  message?: string
}

export interface UserResponse {
  success: boolean
  data: User
  message?: string
}

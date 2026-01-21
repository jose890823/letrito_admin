/**
 * Configuración de módulos - PublishSparks Admin
 *
 * Aquí se registran todos los módulos activos de la aplicación.
 * Para desactivar un módulo, simplemente comentar o eliminar su entrada.
 *
 * allowedRoles: Define qué roles pueden ver este módulo.
 * Si no se especifica, todos los roles pueden verlo.
 */

export type UserRole = 'client' | 'admin' | 'super_admin'

export interface ModuleConfig {
  name: string
  enabled: boolean
  route: string
  icon?: string
  iconColor?: string
  label: string
  /** Roles que pueden acceder a este módulo. Si no se especifica, todos pueden acceder. */
  allowedRoles?: UserRole[]
}

export const modules: ModuleConfig[] = [
  {
    name: 'users',
    enabled: true,
    route: '/users',
    icon: 'users',
    iconColor: '#f43f5e', // rose-500
    label: 'Usuarios',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'subscriptions',
    enabled: true,
    route: '/subscriptions',
    icon: 'credit-card',
    iconColor: '#06b6d4', // cyan-500
    label: 'Suscripciones',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'payments',
    enabled: true,
    route: '/payments',
    icon: 'wallet',
    iconColor: '#f59e0b', // amber-500
    label: 'Pagos',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'niches',
    enabled: true,
    route: '/niches',
    icon: 'layers',
    iconColor: '#8b5cf6', // violet-500
    label: 'Nichos',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'generations',
    enabled: true,
    route: '/generations',
    icon: 'sparkles',
    iconColor: '#10b981', // emerald-500
    label: 'Generaciones',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'streaks',
    enabled: true,
    route: '/streaks',
    icon: 'flame',
    iconColor: '#f97316', // orange-500
    label: 'Rachas',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'events',
    enabled: true,
    route: '/events',
    icon: 'activity',
    iconColor: '#6366f1', // indigo-500
    label: 'Actividad',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'contact',
    enabled: true,
    route: '/contact',
    icon: 'mail',
    iconColor: '#ec4899', // pink-500
    label: 'Mensajes',
    allowedRoles: ['admin', 'super_admin'],
  },
  // TODO: Agregar más módulos de PublishSparks aquí
  // {
  //   name: 'prompts',
  //   enabled: true,
  //   route: '/prompts',
  //   icon: 'message-square',
  //   iconColor: '#22c55e', // green-500
  //   label: 'Prompts',
  //   allowedRoles: ['admin', 'super_admin'],
  // },
]

/**
 * Obtener solo módulos activos (sin filtrar por rol)
 */
export const getActiveModules = () => modules.filter(m => m.enabled)

/**
 * Obtener módulos activos filtrados por los roles del usuario
 * @param userRoles - Array de roles del usuario o rol único para compatibilidad
 */
export const getActiveModulesForRole = (userRoles?: UserRole[] | UserRole | string) => {
  // Normalizar a array
  const roles = normalizeRoles(userRoles)

  return modules.filter(m => {
    // El módulo debe estar habilitado
    if (!m.enabled) return false

    // Si no tiene restricción de roles, todos pueden verlo
    if (!m.allowedRoles || m.allowedRoles.length === 0) return true

    // Si tiene restricción, verificar que el usuario tenga al menos uno de los roles permitidos
    if (!roles || roles.length === 0) return false
    return roles.some(role => m.allowedRoles!.includes(role))
  })
}

/**
 * Verificar si un módulo está activo
 */
export const isModuleActive = (moduleName: string) => {
  const module = modules.find(m => m.name === moduleName)
  return module?.enabled ?? false
}

/**
 * Verificar si un usuario puede acceder a un módulo específico
 * @param moduleName - Nombre del módulo
 * @param userRoles - Array de roles del usuario o rol único para compatibilidad
 */
export const canAccessModule = (moduleName: string, userRoles?: UserRole[] | UserRole | string) => {
  const module = modules.find(m => m.name === moduleName)
  if (!module || !module.enabled) return false

  // Si no tiene restricción de roles, todos pueden acceder
  if (!module.allowedRoles || module.allowedRoles.length === 0) return true

  // Normalizar a array
  const roles = normalizeRoles(userRoles)

  // Verificar que el usuario tenga al menos uno de los roles permitidos
  if (!roles || roles.length === 0) return false
  return roles.some(role => module.allowedRoles!.includes(role))
}

/**
 * Normaliza el parámetro de roles a un array
 * Soporta: array de roles, rol único string, o undefined
 */
function normalizeRoles(userRoles?: UserRole[] | UserRole | string): UserRole[] {
  if (!userRoles) return []
  if (Array.isArray(userRoles)) return userRoles
  return [userRoles as UserRole]
}

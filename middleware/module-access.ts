import { useAuth } from '~/modules/auth/composables/useAuth'
import { canAccessModule } from '~/app/module-config'

/**
 * Middleware de acceso a módulos
 * Verifica que el usuario tenga el rol necesario para acceder al módulo
 */
export default defineNuxtRouteMiddleware(async (to, from) => {
  // Solo ejecutar en el cliente
  if (import.meta.server) {
    return
  }

  const { user, isAuthenticated } = useAuth()

  // Si no está autenticado, dejar que el middleware de auth maneje la redirección
  if (!isAuthenticated.value) {
    return
  }

  // Obtener el nombre del módulo desde la ruta
  const path = to.path
  const moduleName = getModuleNameFromPath(path)

  // Si no hay módulo asociado, permitir acceso
  if (!moduleName) {
    return
  }

  // Verificar si el usuario puede acceder al módulo
  const userRoles = user.value?.roles
  if (!canAccessModule(moduleName, userRoles)) {
    console.warn(`Acceso denegado al módulo '${moduleName}' para roles [${userRoles?.join(', ')}]`)
    // Redirigir a la página principal
    return navigateTo('/')
  }
})

/**
 * Extrae el nombre del módulo desde la ruta
 */
function getModuleNameFromPath(path: string): string | null {
  // Mapeo de rutas a nombres de módulos
  const routeToModule: Record<string, string> = {
    '/users': 'users',
    '/subscriptions': 'subscriptions',
    '/payments': 'payments',
    '/niches': 'niches',
    '/generations': 'generations',
    '/streaks': 'streaks',
    '/events': 'events',
  }

  // Buscar coincidencia exacta o que comience con la ruta
  for (const [route, moduleName] of Object.entries(routeToModule)) {
    if (path === route || path.startsWith(`${route}/`)) {
      return moduleName
    }
  }

  return null
}

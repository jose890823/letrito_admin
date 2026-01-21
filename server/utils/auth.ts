import type { H3Event } from 'h3'

/**
 * Obtiene el token de autenticación del request
 * Primero intenta desde el header Authorization, luego desde la cookie
 */
export function getAuthToken(event: H3Event): string | null {
  // 1. Intentar desde header Authorization (para llamadas del cliente)
  const authHeader = getHeader(event, 'Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  // 2. Intentar desde cookie (para SSR)
  const tokenFromCookie = getCookie(event, 'auth-access-token')
  if (tokenFromCookie) {
    return tokenFromCookie
  }

  return null
}

/**
 * Obtiene los headers de autenticación para enviar al backend
 */
export function getAuthHeaders(event: H3Event): Record<string, string> {
  const token = getAuthToken(event)

  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

import { getAuthHeaders, getAuthToken } from '~/server/utils/auth'

/**
 * API: GET /api/auth/me
 * Obtener usuario actual
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getAuthToken(event)

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'No autorizado',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/auth/me`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.data?.message || error.message || 'Error obteniendo usuario',
    })
  }
})

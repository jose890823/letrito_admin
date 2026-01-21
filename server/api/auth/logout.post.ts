import { getAuthHeaders } from '~/server/utils/auth'

/**
 * API: POST /api/auth/logout
 * Proxy al backend de autenticación
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  try {
    const response = await $fetch(`${config.public.apiUrl}/auth/logout`, {
      method: 'POST',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.data?.message || error.message || 'Error en el logout',
    })
  }
})

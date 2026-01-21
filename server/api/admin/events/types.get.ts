import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/events/types
 * Obtener lista de tipos de eventos
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/events/types`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener tipos de eventos',
    })
  }
})

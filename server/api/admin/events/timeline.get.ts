import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/events/timeline
 * Obtener timeline de actividad
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const days = query.days ? `?days=${query.days}` : ''

    const response = await $fetch(`${config.public.apiUrl}/admin/events/timeline${days}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener timeline',
    })
  }
})

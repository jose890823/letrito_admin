import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/dashboard/stats
 * Obtener estadísticas consolidadas del dashboard
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const params = new URLSearchParams()
    if (query.days) params.append('days', String(query.days))

    const url = `${config.public.apiUrl}/admin/dashboard/stats${params.toString() ? `?${params}` : ''}`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener estadísticas del dashboard',
    })
  }
})

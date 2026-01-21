import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/analytics
 * Obtener estadísticas globales de analíticas
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const params = new URLSearchParams()

    if (query.days) params.append('days', String(query.days))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/analytics/admin/global?${queryString}`
      : `${config.public.apiUrl}/analytics/admin/global`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener analíticas globales',
    })
  }
})

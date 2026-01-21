import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/generations
 * Obtener lista de generaciones con filtros
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const params = new URLSearchParams()

    if (query.page) params.append('page', String(query.page))
    if (query.limit) params.append('limit', String(query.limit))
    if (query.status) params.append('status', String(query.status))
    if (query.nicheId) params.append('nicheId', String(query.nicheId))
    if (query.userId) params.append('userId', String(query.userId))
    if (query.platform) params.append('platform', String(query.platform))
    if (query.startDate) params.append('startDate', String(query.startDate))
    if (query.endDate) params.append('endDate', String(query.endDate))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/admin/generations?${queryString}`
      : `${config.public.apiUrl}/admin/generations`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener generaciones',
    })
  }
})

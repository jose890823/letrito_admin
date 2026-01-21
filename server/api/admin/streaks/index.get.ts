import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/streaks
 * Obtener lista de streaks con filtros
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const params = new URLSearchParams()

    if (query.page) params.append('page', String(query.page))
    if (query.limit) params.append('limit', String(query.limit))
    if (query.minStreak) params.append('minStreak', String(query.minStreak))
    if (query.sortBy) params.append('sortBy', String(query.sortBy))
    if (query.sortOrder) params.append('sortOrder', String(query.sortOrder))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/admin/streaks?${queryString}`
      : `${config.public.apiUrl}/admin/streaks`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener streaks',
    })
  }
})

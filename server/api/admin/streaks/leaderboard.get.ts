import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/streaks/leaderboard
 * Obtener ranking de streaks
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const limit = query.limit ? `?limit=${query.limit}` : ''

    const response = await $fetch(`${config.public.apiUrl}/admin/streaks/leaderboard${limit}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener leaderboard',
    })
  }
})

import { getAuthHeaders } from '~/server/utils/auth'
/**
 * GET /api/users/admin/:id/activity/stats
 * Obtener estadísticas de actividad del usuario (Admin)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/${id}/activity/stats`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener estadísticas de actividad',
    })
  }
})

import { getAuthHeaders } from '~/server/utils/auth'

/**
 * PATCH /api/admin/streaks/:id/reset
 * Resetear racha de un usuario
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/streaks/${id}/reset`, {
      method: 'PATCH',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al resetear racha',
    })
  }
})

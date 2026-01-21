import { getAuthHeaders } from '~/server/utils/auth'

/**
 * PATCH /api/admin/streaks/:id/adjust
 * Ajustar racha manualmente
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/streaks/${id}/adjust`, {
      method: 'PATCH',
      headers: {
        ...getAuthHeaders(event),
        'Content-Type': 'application/json',
      },
      body,
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al ajustar racha',
    })
  }
})

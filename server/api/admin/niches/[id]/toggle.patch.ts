import { getAuthHeaders } from '~/server/utils/auth'

/**
 * PATCH /api/admin/niches/:id/toggle
 * Activar/desactivar nicho
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/niches/${id}/toggle`, {
      method: 'PATCH',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al cambiar estado del nicho',
    })
  }
})

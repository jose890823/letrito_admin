import { getAuthHeaders } from '~/server/utils/auth'
/**
 * PATCH /api/users/admin/:id/deactivate
 * Desactivar usuario (Admin)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/${id}/deactivate`, {
      method: 'PATCH',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al desactivar usuario',
    })
  }
})

import { getAuthHeaders } from '~/server/utils/auth'
/**
 * PATCH /api/users/admin/:id/activate
 * Activar usuario (Admin)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/${id}/activate`, {
      method: 'PATCH',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al activar usuario',
    })
  }
})

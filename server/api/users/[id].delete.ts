import { getAuthHeaders } from '~/server/utils/auth'
/**
 * DELETE /api/users/:id
 * Eliminar un usuario
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al eliminar usuario',
    })
  }
})

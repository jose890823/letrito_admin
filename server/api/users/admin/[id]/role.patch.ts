import { getAuthHeaders } from '~/server/utils/auth'
/**
 * PATCH /api/users/admin/:id/role
 * Cambiar rol del usuario (Solo Super Admin)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/${id}/role`, {
      method: 'PATCH',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al cambiar rol del usuario',
    })
  }
})

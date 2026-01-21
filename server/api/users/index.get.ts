import { getAuthHeaders } from '~/server/utils/auth'
/**
 * GET /api/users
 * Obtener lista de usuarios
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/all`, {
      method: 'GET',
      params: query,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener usuarios',
    })
  }
})

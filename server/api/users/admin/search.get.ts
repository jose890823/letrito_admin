import { getAuthHeaders } from '~/server/utils/auth'
/**
 * GET /api/users/admin/search
 * Buscar usuarios (Admin)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/users/admin/search`, {
      method: 'GET',
      query,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al buscar usuarios',
    })
  }
})

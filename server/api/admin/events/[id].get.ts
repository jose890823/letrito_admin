import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/events/:id
 * Obtener un evento por ID
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/events/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener evento',
    })
  }
})

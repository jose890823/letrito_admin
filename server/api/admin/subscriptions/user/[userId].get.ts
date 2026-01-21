import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/subscriptions/user/:userId
 * Obtener suscripcion activa de un usuario
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const userId = getRouterParam(event, 'userId')

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/subscriptions/user/${userId}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener suscripcion',
    })
  }
})

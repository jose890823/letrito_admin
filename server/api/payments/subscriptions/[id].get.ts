import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/payments/subscriptions/:id
 * Obtener una suscripción por ID
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de suscripción requerido',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/payments/subscriptions/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener suscripción',
    })
  }
})

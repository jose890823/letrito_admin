import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/payments/subscriptions/:id/payments
 * Obtener pagos de una suscripción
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
    const response = await $fetch(`${config.public.apiUrl}/payments/subscriptions/${id}/payments`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener pagos',
    })
  }
})

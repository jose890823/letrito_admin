import { getAuthHeaders } from '~/server/utils/auth'

/**
 * POST /api/payments/subscriptions/:id/cancel
 * Cancelar una suscripción
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de suscripción requerido',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/payments/subscriptions/${id}/cancel`, {
      method: 'POST',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al cancelar suscripción',
    })
  }
})

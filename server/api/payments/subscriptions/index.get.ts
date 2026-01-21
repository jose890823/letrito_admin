import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/payments/subscriptions
 * Obtener lista de suscripciones
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/payments/subscriptions`, {
      method: 'GET',
      params: query,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener suscripciones',
    })
  }
})

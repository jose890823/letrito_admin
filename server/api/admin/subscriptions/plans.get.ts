import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/subscriptions/plans
 * Obtener lista de planes disponibles
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/subscriptions/plans`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener planes',
    })
  }
})

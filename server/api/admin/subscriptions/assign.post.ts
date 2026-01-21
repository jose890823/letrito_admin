import { getAuthHeaders } from '~/server/utils/auth'

/**
 * POST /api/admin/subscriptions/assign
 * Asignar plan a un usuario
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/subscriptions/assign`, {
      method: 'POST',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al asignar plan',
    })
  }
})

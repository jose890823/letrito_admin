import { getAuthHeaders } from '~/server/utils/auth'

/**
 * DELETE /api/admin/subscriptions/remove/:userId
 * Remover plan de un usuario
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const userId = getRouterParam(event, 'userId')
  const body = await readBody(event).catch(() => ({}))

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/subscriptions/remove/${userId}`, {
      method: 'DELETE',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al remover plan',
    })
  }
})

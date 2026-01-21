import { getAuthHeaders } from '~/server/utils/auth'

/**
 * PUT /api/admin/niches/:id
 * Actualizar nicho
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/niches/${id}`, {
      method: 'PUT',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.error?.message || error.data?.message || 'Error al actualizar nicho',
    })
  }
})

import { getAuthHeaders } from '~/server/utils/auth'

/**
 * DELETE /api/admin/generations/:id
 * Eliminar una generación
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de generación requerido',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/generations/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al eliminar generación',
    })
  }
})

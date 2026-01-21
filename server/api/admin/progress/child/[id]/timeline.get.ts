import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/progress/child/:id/timeline
 * Obtener línea de tiempo de logros de un niño
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de perfil requerido',
    })
  }

  try {
    const params = new URLSearchParams()

    if (query.limit) params.append('limit', String(query.limit))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/progress/admin/child/${id}/timeline?${queryString}`
      : `${config.public.apiUrl}/progress/admin/child/${id}/timeline`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    const statusCode = error.statusCode || error.status || 500
    const errorMessage = error.data?.error?.message || error.data?.message || error.message

    if (statusCode === 401) {
      throw createError({
        statusCode: 401,
        message: 'No autorizado. Por favor inicia sesión nuevamente.',
      })
    }

    if (statusCode === 403) {
      throw createError({
        statusCode: 403,
        message: 'No tienes permisos para acceder a esta sección.',
      })
    }

    throw createError({
      statusCode,
      message: errorMessage || 'Error al obtener línea de tiempo',
    })
  }
})

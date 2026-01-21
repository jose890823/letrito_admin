import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/progress/child/:id/weekly-activity
 * Obtener actividad semanal de un niño
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de perfil requerido',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/progress/admin/child/${id}/weekly-activity`, {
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
      message: errorMessage || 'Error al obtener actividad semanal',
    })
  }
})

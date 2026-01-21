import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/analytics/:childId/weekly
 * Obtener reportes semanales de un niño
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const childId = getRouterParam(event, 'childId')
  const query = getQuery(event)

  if (!childId) {
    throw createError({
      statusCode: 400,
      message: 'ID de niño requerido',
    })
  }

  try {
    const params = new URLSearchParams()

    if (query.weeks) params.append('weeks', String(query.weeks))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/analytics/${childId}/weekly?${queryString}`
      : `${config.public.apiUrl}/analytics/${childId}/weekly`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener reportes semanales',
    })
  }
})

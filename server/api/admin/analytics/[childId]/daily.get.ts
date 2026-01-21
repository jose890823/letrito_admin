import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/analytics/:childId/daily
 * Obtener uso diario de un niño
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

    if (query.days) params.append('days', String(query.days))
    if (query.startDate) params.append('startDate', String(query.startDate))
    if (query.endDate) params.append('endDate', String(query.endDate))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/analytics/${childId}/daily?${queryString}`
      : `${config.public.apiUrl}/analytics/${childId}/daily`

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener uso diario',
    })
  }
})

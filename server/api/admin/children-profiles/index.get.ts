import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/children-profiles
 * Obtener lista de perfiles de niños con filtros
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  try {
    const params = new URLSearchParams()

    if (query.page) params.append('page', String(query.page))
    if (query.limit) params.append('limit', String(query.limit))
    if (query.search) params.append('search', String(query.search))
    if (query.userId) params.append('userId', String(query.userId))
    if (query.sortBy) params.append('sortBy', String(query.sortBy))
    if (query.sortOrder) params.append('sortOrder', String(query.sortOrder))

    const queryString = params.toString()
    const url = queryString
      ? `${config.public.apiUrl}/children-profiles/admin?${queryString}`
      : `${config.public.apiUrl}/children-profiles/admin`

    console.log('[children-profiles] Fetching:', url)

    const response = await $fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    const statusCode = error.statusCode || error.status || 500
    const errorMessage = error.data?.error?.message || error.data?.message || error.message

    console.error('[children-profiles] Error:', statusCode, errorMessage)

    // Pass through authentication errors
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
      message: errorMessage || 'Error al obtener perfiles de niños',
    })
  }
})

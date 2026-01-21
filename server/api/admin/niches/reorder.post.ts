import { getAuthHeaders } from '~/server/utils/auth'

/**
 * POST /api/admin/niches/reorder
 * Reordenar nichos
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/niches/reorder`, {
      method: 'POST',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al reordenar nichos',
    })
  }
})

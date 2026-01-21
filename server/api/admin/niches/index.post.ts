import { getAuthHeaders } from '~/server/utils/auth'

/**
 * POST /api/admin/niches
 * Crear nuevo nicho
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/admin/niches`, {
      method: 'POST',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.error?.message || error.data?.message || 'Error al crear nicho',
    })
  }
})

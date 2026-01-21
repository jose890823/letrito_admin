import { getAuthHeaders } from '~/server/utils/auth'

/**
 * POST /api/admin/children-profiles
 * Crear un nuevo perfil de niño
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/children-profiles`, {
      method: 'POST',
      headers: getAuthHeaders(event),
      body,
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al crear perfil de niño',
    })
  }
})

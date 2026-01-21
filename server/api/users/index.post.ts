import { getAuthHeaders } from '~/server/utils/auth'
/**
 * POST /api/users
 * Crear nuevo usuario (usa el endpoint de registro)
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    const response = await $fetch(`${config.public.apiUrl}/auth/register`, {
      method: 'POST',
      body,
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al crear usuario',
    })
  }
})

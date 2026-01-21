import { getAuthHeaders } from '~/server/utils/auth'

/**
 * GET /api/admin/children-profiles/:id
 * Obtener un perfil de niño por ID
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
    const response = await $fetch(`${config.public.apiUrl}/children-profiles/admin/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(event),
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al obtener perfil de niño',
    })
  }
})

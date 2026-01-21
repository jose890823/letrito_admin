import { getAuthHeaders } from '~/server/utils/auth'

/**
 * PUT /api/admin/children-profiles/:id
 * Actualizar un perfil de niño
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({
      statusCode: 400,
      message: 'ID de perfil requerido',
    })
  }

  try {
    const response = await $fetch(`${config.public.apiUrl}/children-profiles/admin/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(event),
      body,
    })

    return response
  } catch (error: any) {
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.data?.message || 'Error al actualizar perfil de niño',
    })
  }
})

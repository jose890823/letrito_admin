/**
 * API: POST /api/auth/login
 * Proxy al backend de autenticación
 */

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  try {
    // Hacer proxy al backend real
    const response = await $fetch(`${config.public.apiUrl}/auth/login`, {
      method: 'POST',
      body,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    return response
  } catch (error: any) {
    // El backend devuelve: { success: false, error: { message: "..." } }
    const backendMessage = error.data?.error?.message || error.data?.message || 'Credenciales inválidas'

    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: backendMessage,
      data: {
        message: backendMessage,
        error: error.data?.error,
      },
    })
  }
})

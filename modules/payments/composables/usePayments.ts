import { ref } from 'vue'
import type {
  Payment,
  PaymentFilters,
  PaymentListResponse,
  PaymentResponse,
} from '../types'
import { useAuth } from '~/modules/auth/composables/useAuth'

/**
 * Composable para gestionar pagos
 */
export const usePayments = () => {
  const { accessToken, refreshAccessToken, logout } = useAuth()

  // Estado
  const payments = ref<Payment[]>([])
  const currentPayment = ref<Payment | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const total = ref(0)
  const page = ref(1)
  const limit = ref(10)

  /**
   * Obtener headers de autenticación
   */
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${accessToken.value}`,
  })

  /**
   * Ejecutar petición con manejo de 401
   */
  const fetchWithAuth = async <T>(
    url: string,
    options: Parameters<typeof $fetch>[1] = {},
    retryOnUnauthorized = true
  ): Promise<T> => {
    try {
      const response = await $fetch<T>(url, {
        ...options,
        headers: {
          ...options.headers,
          ...getAuthHeaders(),
        },
      })
      return response as T
    } catch (e: any) {
      if (e.statusCode === 401 && retryOnUnauthorized) {
        console.log('Token expirado en pagos, intentando refrescar...')
        const refreshed = await refreshAccessToken()

        if (refreshed) {
          return await fetchWithAuth<T>(url, options, false)
        }

        await logout()
      }
      throw e
    }
  }

  /**
   * Listar pagos (usando los pagos de suscripciones existentes)
   * Nota: El backend actual no tiene un endpoint específico de pagos admin,
   * así que iteramos por las suscripciones
   */
  const fetchPayments = async (filters?: PaymentFilters) => {
    loading.value = true
    error.value = null

    try {
      // Primero obtenemos las suscripciones
      const subsResponse = await fetchWithAuth<any>('/api/payments/subscriptions', {
        method: 'GET',
        params: { limit: 100 },
      })

      const allPayments: Payment[] = []

      if (subsResponse.success && subsResponse.data) {
        const subs = Array.isArray(subsResponse.data) ? subsResponse.data : []

        // Para cada suscripción, obtener sus pagos
        for (const sub of subs) {
          try {
            const paymentsResponse = await fetchWithAuth<any>(`/api/payments/subscriptions/${sub.id}/payments`, {
              method: 'GET',
            })

            if (paymentsResponse.success && paymentsResponse.data) {
              const subPayments = Array.isArray(paymentsResponse.data) ? paymentsResponse.data : []
              allPayments.push(...subPayments.map((p: any) => ({
                ...p,
                subscription: {
                  id: sub.id,
                  planType: sub.planType,
                  status: sub.status,
                },
              })))
            }
          } catch {
            // Continuar si una suscripción no tiene pagos
          }
        }
      }

      // Filtrar por estado si se especifica
      let filteredPayments = allPayments
      if (filters?.status) {
        filteredPayments = filteredPayments.filter(p => p.status === filters.status)
      }

      // Ordenar por fecha de creación (más reciente primero)
      filteredPayments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      // Paginar
      const pageNum = filters?.page || page.value
      const limitNum = filters?.limit || limit.value
      const start = (pageNum - 1) * limitNum
      const end = start + limitNum

      payments.value = filteredPayments.slice(start, end)
      total.value = filteredPayments.length
      page.value = pageNum
      limit.value = limitNum

      return { success: true, data: payments.value }
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener pagos'
      console.error('Error fetching payments:', e)
      payments.value = []
      total.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener estadísticas de pagos
   */
  const getStats = async () => {
    loading.value = true
    error.value = null

    try {
      // Obtener todos los pagos para calcular estadísticas
      await fetchPayments({ limit: 1000 })

      const allPayments = payments.value
      const now = new Date()
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

      const thisMonthPayments = allPayments.filter(
        p => new Date(p.createdAt) >= thisMonth && p.status === 'completed'
      )

      return {
        total: allPayments.length,
        completed: allPayments.filter(p => p.status === 'completed').length,
        failed: allPayments.filter(p => p.status === 'failed').length,
        pending: allPayments.filter(p => p.status === 'pending').length,
        refunded: allPayments.filter(p => p.status === 'refunded').length,
        totalRevenue: allPayments
          .filter(p => p.status === 'completed')
          .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0),
        thisMonthRevenue: thisMonthPayments
          .reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0),
      }
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener estadísticas'
      console.error('Error getting stats:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Limpiar estado
   */
  const clearError = () => {
    error.value = null
  }

  const resetState = () => {
    payments.value = []
    currentPayment.value = null
    error.value = null
    total.value = 0
    page.value = 1
  }

  return {
    // Estado
    payments,
    currentPayment,
    loading,
    error,
    total,
    page,
    limit,
    // Métodos
    fetchPayments,
    getStats,
    clearError,
    resetState,
  }
}

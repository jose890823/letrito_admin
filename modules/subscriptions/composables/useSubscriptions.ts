import { ref } from 'vue'
import type {
  Subscription,
  SubscriptionFilters,
  SubscriptionListResponse,
  SubscriptionResponse,
  CancelSubscriptionDto,
} from '../types'
import { useAuth } from '~/modules/auth/composables/useAuth'

/**
 * Composable para gestionar suscripciones
 */
export const useSubscriptions = () => {
  const { accessToken, refreshAccessToken, logout } = useAuth()

  // Estado
  const subscriptions = ref<Subscription[]>([])
  const currentSubscription = ref<Subscription | null>(null)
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
        console.log('Token expirado en suscripciones, intentando refrescar...')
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
   * Listar suscripciones con filtros y paginación
   */
  const fetchSubscriptions = async (filters?: SubscriptionFilters) => {
    loading.value = true
    error.value = null

    try {
      const params = {
        page: filters?.page || page.value,
        limit: filters?.limit || limit.value,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.planType && { planType: filters.planType }),
      }

      const response = await fetchWithAuth<SubscriptionListResponse>('/api/payments/subscriptions', {
        method: 'GET',
        params,
      })

      if (response.success && response.data) {
        subscriptions.value = Array.isArray(response.data) ? response.data : []
        total.value = response.meta?.total || subscriptions.value.length
        page.value = response.meta?.page || 1
        limit.value = response.meta?.limit || 10
      } else {
        subscriptions.value = []
        total.value = 0
      }

      return response
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener suscripciones'
      console.error('Error fetching subscriptions:', e)
      subscriptions.value = []
      total.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener una suscripción por ID
   */
  const fetchSubscription = async (id: string): Promise<Subscription | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<SubscriptionResponse>(`/api/payments/subscriptions/${id}`, {
        method: 'GET',
      })

      if (response.success && response.data) {
        currentSubscription.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener suscripción'
      console.error('Error fetching subscription:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Cancelar una suscripción
   */
  const cancelSubscription = async (id: string, dto: CancelSubscriptionDto): Promise<Subscription | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<SubscriptionResponse>(`/api/payments/subscriptions/${id}/cancel`, {
        method: 'POST',
        body: dto,
      })

      if (response.success && response.data) {
        // Actualizar en la lista
        const index = subscriptions.value.findIndex((s) => s.id === id)
        if (index !== -1) {
          subscriptions.value[index] = response.data
        }
        currentSubscription.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cancelar suscripción'
      console.error('Error canceling subscription:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener pagos de una suscripción
   */
  const getSubscriptionPayments = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<any>(`/api/payments/subscriptions/${id}/payments`, {
        method: 'GET',
      })

      return response.data || []
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener pagos'
      console.error('Error getting subscription payments:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener estadísticas de suscripciones
   */
  const getStats = async () => {
    loading.value = true
    error.value = null

    try {
      // Obtener todas las suscripciones para calcular estadísticas
      const response = await fetchWithAuth<SubscriptionListResponse>('/api/payments/subscriptions', {
        method: 'GET',
        params: { limit: 1000 },
      })

      if (response.success && response.data) {
        const allSubs = Array.isArray(response.data) ? response.data : []

        return {
          total: allSubs.length,
          active: allSubs.filter(s => s.status === 'active').length,
          cancelled: allSubs.filter(s => s.status === 'cancelled').length,
          pendingPayment: allSubs.filter(s => s.status === 'pending_payment').length,
          pastDue: allSubs.filter(s => s.status === 'past_due').length,
          mrr: allSubs
            .filter(s => s.status === 'active')
            .reduce((sum, s) => sum + parseFloat(s.monthlyPrice || '0'), 0),
        }
      }

      return {
        total: 0,
        active: 0,
        cancelled: 0,
        pendingPayment: 0,
        pastDue: 0,
        mrr: 0,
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
    subscriptions.value = []
    currentSubscription.value = null
    error.value = null
    total.value = 0
    page.value = 1
  }

  return {
    // Estado
    subscriptions,
    currentSubscription,
    loading,
    error,
    total,
    page,
    limit,
    // Métodos
    fetchSubscriptions,
    fetchSubscription,
    cancelSubscription,
    getSubscriptionPayments,
    getStats,
    clearError,
    resetState,
  }
}

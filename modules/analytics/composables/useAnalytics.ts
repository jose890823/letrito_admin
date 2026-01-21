import { ref } from 'vue'
import type {
  GlobalAnalytics,
  ChildAnalytics,
  DailyUsage,
  WeeklyReport,
  AnalyticsFilters,
} from '../types'
import { useAuth } from '~/modules/auth/composables/useAuth'

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

/**
 * Composable para gestionar analíticas de uso
 */
export const useAnalytics = () => {
  const { accessToken, refreshAccessToken, logout } = useAuth()

  // Estado
  const globalStats = ref<GlobalAnalytics | null>(null)
  const childAnalytics = ref<ChildAnalytics | null>(null)
  const dailyUsage = ref<DailyUsage[]>([])
  const weeklyReports = ref<WeeklyReport[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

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
   * Obtener estadísticas globales
   */
  const fetchGlobalStats = async (days: number = 30) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<GlobalAnalytics>>(
        '/api/admin/analytics',
        {
          method: 'GET',
          params: { days },
        }
      )

      if (response.success && response.data) {
        globalStats.value = response.data
      }

      return response.data
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener analíticas globales'
      console.error('Error fetching global analytics:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener analíticas de un niño específico
   */
  const fetchChildAnalytics = async (childId: string, days: number = 30) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ChildAnalytics>>(
        `/api/admin/analytics/${childId}`,
        {
          method: 'GET',
          params: { days },
        }
      )

      if (response.success && response.data) {
        childAnalytics.value = response.data
        dailyUsage.value = response.data.dailyUsage || []
        weeklyReports.value = response.data.weeklyReports || []
      }

      return response.data
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener analíticas del niño'
      console.error('Error fetching child analytics:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener uso diario de un niño
   */
  const fetchDailyUsage = async (childId: string, filters?: AnalyticsFilters) => {
    loading.value = true
    error.value = null

    try {
      const params: Record<string, any> = {}
      if (filters?.startDate) params.startDate = filters.startDate
      if (filters?.endDate) params.endDate = filters.endDate
      if (filters?.days) params.days = filters.days

      const response = await fetchWithAuth<ApiResponse<DailyUsage[]>>(
        `/api/admin/analytics/${childId}/daily`,
        {
          method: 'GET',
          params,
        }
      )

      if (response.success && response.data) {
        dailyUsage.value = response.data
      }

      return response.data
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener uso diario'
      console.error('Error fetching daily usage:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener reportes semanales de un niño
   */
  const fetchWeeklyReports = async (childId: string, weeks: number = 4) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<WeeklyReport[]>>(
        `/api/admin/analytics/${childId}/weekly`,
        {
          method: 'GET',
          params: { weeks },
        }
      )

      if (response.success && response.data) {
        weeklyReports.value = response.data
      }

      return response.data
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener reportes semanales'
      console.error('Error fetching weekly reports:', e)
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
    globalStats.value = null
    childAnalytics.value = null
    dailyUsage.value = []
    weeklyReports.value = []
    error.value = null
  }

  return {
    // Estado
    globalStats,
    childAnalytics,
    dailyUsage,
    weeklyReports,
    loading,
    error,
    // Métodos
    fetchGlobalStats,
    fetchChildAnalytics,
    fetchDailyUsage,
    fetchWeeklyReports,
    clearError,
    resetState,
  }
}

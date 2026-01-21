import { ref } from 'vue'
import type {
  ProgressEntry,
  LearningSession,
  ProgressStats,
  ProgressSummary,
  ChildLevel,
  WeeklyActivity,
  SessionHistory,
  ElementProgress,
  Timeline,
  ProgressFilters,
  SessionFilters,
  PaginatedProgress,
  PaginatedSessions,
} from '../types'
import { useAuth } from '~/modules/auth/composables/useAuth'

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

/**
 * Composable para gestionar progreso de aprendizaje
 */
export const useProgress = () => {
  const { accessToken, refreshAccessToken, logout } = useAuth()

  // Estado
  const progressEntries = ref<ProgressEntry[]>([])
  const sessions = ref<LearningSession[]>([])
  const stats = ref<ProgressStats | null>(null)
  const currentSummary = ref<ProgressSummary | null>(null)
  const currentLevel = ref<ChildLevel | null>(null)
  const currentWeeklyActivity = ref<WeeklyActivity | null>(null)
  const currentSessionHistory = ref<SessionHistory | null>(null)
  const currentLettersProgress = ref<ElementProgress[]>([])
  const currentTimeline = ref<Timeline | null>(null)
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
        console.log('Token expirado en progress, intentando refrescar...')
        const refreshed = await refreshAccessToken()

        if (refreshed) {
          return await fetchWithAuth<T>(url, options, false)
        }

        await logout()
      }
      throw e
    }
  }

  // ============================================
  // GLOBAL STATS
  // ============================================

  /**
   * Obtener estadísticas globales de progreso
   */
  const fetchStats = async (): Promise<ProgressStats | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ProgressStats>>(
        '/api/admin/progress/stats',
        { method: 'GET' }
      )

      if (response.success && response.data) {
        stats.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener estadísticas'
      console.error('Error fetching progress stats:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  // ============================================
  // PROGRESS ENTRIES
  // ============================================

  /**
   * Listar registros de progreso con filtros
   */
  const fetchProgress = async (filters?: ProgressFilters) => {
    loading.value = true
    error.value = null

    try {
      const params = {
        page: filters?.page || page.value,
        limit: filters?.limit || limit.value,
        ...(filters?.childProfileId && { childProfileId: filters.childProfileId }),
        ...(filters?.elementType && { elementType: filters.elementType }),
        ...(filters?.masteryLevel && { masteryLevel: filters.masteryLevel }),
        ...(filters?.sortBy && { sortBy: filters.sortBy }),
        ...(filters?.sortOrder && { sortOrder: filters.sortOrder }),
      }

      const response = await fetchWithAuth<ApiResponse<PaginatedProgress>>(
        '/api/admin/progress',
        {
          method: 'GET',
          params,
        }
      )

      if (response.success && response.data) {
        progressEntries.value = response.data.data || []
        total.value = response.data.meta?.total || 0
        page.value = response.data.meta?.page || 1
        limit.value = response.data.meta?.limit || 10
      } else {
        progressEntries.value = []
        total.value = 0
      }

      return response
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener registros de progreso'
      console.error('Error fetching progress:', e)
      progressEntries.value = []
      total.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  // ============================================
  // SESSIONS
  // ============================================

  /**
   * Listar sesiones de aprendizaje con filtros
   */
  const fetchSessions = async (filters?: SessionFilters) => {
    loading.value = true
    error.value = null

    try {
      const params = {
        page: filters?.page || page.value,
        limit: filters?.limit || limit.value,
        ...(filters?.childProfileId && { childProfileId: filters.childProfileId }),
        ...(filters?.sortBy && { sortBy: filters.sortBy }),
        ...(filters?.sortOrder && { sortOrder: filters.sortOrder }),
      }

      const response = await fetchWithAuth<ApiResponse<PaginatedSessions>>(
        '/api/admin/progress/sessions',
        {
          method: 'GET',
          params,
        }
      )

      if (response.success && response.data) {
        sessions.value = response.data.data || []
        total.value = response.data.meta?.total || 0
        page.value = response.data.meta?.page || 1
        limit.value = response.data.meta?.limit || 10
      } else {
        sessions.value = []
        total.value = 0
      }

      return response
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener sesiones'
      console.error('Error fetching sessions:', e)
      sessions.value = []
      total.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  // ============================================
  // CHILD-SPECIFIC
  // ============================================

  /**
   * Obtener resumen de progreso de un niño
   */
  const fetchChildSummary = async (childId: string): Promise<ProgressSummary | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ProgressSummary>>(
        `/api/admin/progress/child/${childId}/summary`,
        { method: 'GET' }
      )

      if (response.success && response.data) {
        currentSummary.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener resumen de progreso'
      console.error('Error fetching child summary:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener nivel de un niño
   */
  const fetchChildLevel = async (childId: string): Promise<ChildLevel | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ChildLevel>>(
        `/api/admin/progress/child/${childId}/level`,
        { method: 'GET' }
      )

      if (response.success && response.data) {
        currentLevel.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener nivel del niño'
      console.error('Error fetching child level:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener actividad semanal de un niño
   */
  const fetchChildWeeklyActivity = async (childId: string): Promise<WeeklyActivity | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<WeeklyActivity>>(
        `/api/admin/progress/child/${childId}/weekly-activity`,
        { method: 'GET' }
      )

      if (response.success && response.data) {
        currentWeeklyActivity.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener actividad semanal'
      console.error('Error fetching weekly activity:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener historial de sesiones de un niño
   */
  const fetchChildSessions = async (
    childId: string,
    options?: { page?: number; limit?: number }
  ): Promise<SessionHistory | null> => {
    loading.value = true
    error.value = null

    try {
      const params = {
        ...(options?.page && { page: options.page }),
        ...(options?.limit && { limit: options.limit }),
      }

      const response = await fetchWithAuth<ApiResponse<SessionHistory>>(
        `/api/admin/progress/child/${childId}/sessions`,
        { method: 'GET', params }
      )

      if (response.success && response.data) {
        currentSessionHistory.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener historial de sesiones'
      console.error('Error fetching child sessions:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener progreso de letras de un niño
   */
  const fetchChildLettersProgress = async (childId: string): Promise<ElementProgress[] | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ElementProgress[]>>(
        `/api/admin/progress/child/${childId}/letters`,
        { method: 'GET' }
      )

      if (response.success && response.data) {
        currentLettersProgress.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener progreso de letras'
      console.error('Error fetching letters progress:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener línea de tiempo de un niño
   */
  const fetchChildTimeline = async (
    childId: string,
    options?: { limit?: number }
  ): Promise<Timeline | null> => {
    loading.value = true
    error.value = null

    try {
      const params = {
        ...(options?.limit && { limit: options.limit }),
      }

      const response = await fetchWithAuth<ApiResponse<Timeline>>(
        `/api/admin/progress/child/${childId}/timeline`,
        { method: 'GET', params }
      )

      if (response.success && response.data) {
        currentTimeline.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener línea de tiempo'
      console.error('Error fetching timeline:', e)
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
    progressEntries.value = []
    sessions.value = []
    stats.value = null
    currentSummary.value = null
    currentLevel.value = null
    currentWeeklyActivity.value = null
    currentSessionHistory.value = null
    currentLettersProgress.value = []
    currentTimeline.value = null
    error.value = null
    total.value = 0
    page.value = 1
  }

  return {
    // Estado
    progressEntries,
    sessions,
    stats,
    currentSummary,
    currentLevel,
    currentWeeklyActivity,
    currentSessionHistory,
    currentLettersProgress,
    currentTimeline,
    loading,
    error,
    total,
    page,
    limit,
    // Métodos
    fetchStats,
    fetchProgress,
    fetchSessions,
    fetchChildSummary,
    fetchChildLevel,
    fetchChildWeeklyActivity,
    fetchChildSessions,
    fetchChildLettersProgress,
    fetchChildTimeline,
    clearError,
    resetState,
  }
}

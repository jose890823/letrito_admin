import { ref } from 'vue'
import type {
  Streak,
  StreakDetail,
  StreaksListResponse,
  StreaksStats,
  StreaksFilters,
  LeaderboardEntry,
} from '../types'

export function useStreaks() {
  const streaks = ref<Streak[]>([])
  const currentStreak = ref<StreakDetail | null>(null)
  const stats = ref<StreaksStats | null>(null)
  const leaderboard = ref<LeaderboardEntry[]>([])
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const clearError = () => {
    error.value = null
  }

  /**
   * Obtener lista de streaks con filtros
   */
  const fetchStreaks = async (filters: StreaksFilters = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()

      if (filters.page) params.append('page', String(filters.page))
      if (filters.limit) params.append('limit', String(filters.limit))
      if (filters.minStreak !== undefined) params.append('minStreak', String(filters.minStreak))
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)

      const queryString = params.toString()
      const url = queryString
        ? `/api/admin/streaks?${queryString}`
        : '/api/admin/streaks'

      const response = await $fetch<{ data: StreaksListResponse }>(url)

      if (response.data) {
        streaks.value = response.data.data
        pagination.value = response.data.pagination
      }

      return streaks.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar streaks'
      console.error('Error fetching streaks:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener estadísticas de streaks
   */
  const fetchStats = async () => {
    try {
      const response = await $fetch<{ data: StreaksStats }>('/api/admin/streaks/stats')

      if (response.data) {
        stats.value = response.data
      }

      return stats.value
    } catch (e: any) {
      console.error('Error fetching stats:', e)
      return null
    }
  }

  /**
   * Obtener leaderboard
   */
  const fetchLeaderboard = async (limit: number = 10) => {
    try {
      const response = await $fetch<{ data: LeaderboardEntry[] }>(
        `/api/admin/streaks/leaderboard?limit=${limit}`
      )

      if (response.data) {
        leaderboard.value = response.data
      }

      return leaderboard.value
    } catch (e: any) {
      console.error('Error fetching leaderboard:', e)
      return []
    }
  }

  /**
   * Obtener un streak por ID
   */
  const fetchStreak = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<{ data: StreakDetail }>(`/api/admin/streaks/${id}`)

      if (response.data) {
        currentStreak.value = response.data
      }

      return currentStreak.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar streak'
      console.error('Error fetching streak:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Resetear racha de un usuario
   */
  const resetStreak = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      await ($fetch as Function)(`/api/admin/streaks/${id}/reset`, { method: 'PATCH' })

      // Actualizar lista local
      const streak = streaks.value.find(s => s.id === id)
      if (streak) {
        streak.currentStreak = 0
        streak.streakStartDate = null
      }

      return true
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al resetear racha'
      console.error('Error resetting streak:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Ajustar racha manualmente
   */
  const adjustStreak = async (
    id: string,
    data: { currentStreak?: number; longestStreak?: number }
  ) => {
    loading.value = true
    error.value = null

    try {
      await ($fetch as Function)(`/api/admin/streaks/${id}/adjust`, {
        method: 'PATCH',
        body: data,
      })

      // Actualizar lista local
      const streak = streaks.value.find(s => s.id === id)
      if (streak) {
        if (data.currentStreak !== undefined) streak.currentStreak = data.currentStreak
        if (data.longestStreak !== undefined) streak.longestStreak = data.longestStreak
      }

      return true
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al ajustar racha'
      console.error('Error adjusting streak:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar un streak
   */
  const deleteStreak = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      await ($fetch as Function)(`/api/admin/streaks/${id}`, { method: 'DELETE' })

      // Actualizar lista local
      streaks.value = streaks.value.filter(s => s.id !== id)

      return true
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al eliminar streak'
      console.error('Error deleting streak:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    // Estado
    streaks,
    currentStreak,
    stats,
    leaderboard,
    pagination,
    loading,
    error,

    // Métodos
    clearError,
    fetchStreaks,
    fetchStats,
    fetchLeaderboard,
    fetchStreak,
    resetStreak,
    adjustStreak,
    deleteStreak,
  }
}

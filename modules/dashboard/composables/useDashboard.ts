import { ref } from 'vue'
import type { DashboardStats } from '../types'

export function useDashboard() {
  const stats = ref<DashboardStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchStats = async (days: number = 7) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<{ data: DashboardStats }>('/api/admin/dashboard/stats', {
        params: { days },
      })

      stats.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.data?.message || 'Error al cargar estadísticas'
      console.error('Error fetching dashboard stats:', err)
      return null
    } finally {
      loading.value = false
    }
  }

  const clearError = () => {
    error.value = null
  }

  return {
    stats,
    loading,
    error,
    fetchStats,
    clearError,
  }
}

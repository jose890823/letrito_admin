import { ref } from 'vue'
import type {
  Generation,
  GenerationsListResponse,
  GenerationsStats,
  GenerationsFilters,
} from '../types'

export function useGenerations() {
  const generations = ref<Generation[]>([])
  const currentGeneration = ref<Generation | null>(null)
  const stats = ref<GenerationsStats | null>(null)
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
   * Obtener lista de generaciones con filtros
   */
  const fetchGenerations = async (filters: GenerationsFilters = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()

      if (filters.page) params.append('page', String(filters.page))
      if (filters.limit) params.append('limit', String(filters.limit))
      if (filters.status) params.append('status', filters.status)
      if (filters.nicheId) params.append('nicheId', filters.nicheId)
      if (filters.userId) params.append('userId', filters.userId)
      if (filters.platform) params.append('platform', filters.platform)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)

      const queryString = params.toString()
      const url = queryString
        ? `/api/admin/generations?${queryString}`
        : '/api/admin/generations'

      const response = await $fetch<{ data: GenerationsListResponse }>(url)

      if (response.data) {
        generations.value = response.data.data
        pagination.value = response.data.pagination
      }

      return generations.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar generaciones'
      console.error('Error fetching generations:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener estadísticas de generaciones
   */
  const fetchStats = async () => {
    try {
      const response = await $fetch<{ data: GenerationsStats }>('/api/admin/generations/stats')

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
   * Obtener una generación por ID
   */
  const fetchGeneration = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<{ data: Generation }>(`/api/admin/generations/${id}`)

      if (response.data) {
        currentGeneration.value = response.data
      }

      return currentGeneration.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar generación'
      console.error('Error fetching generation:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar una generación
   */
  const deleteGeneration = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      await ($fetch as Function)(`/api/admin/generations/${id}`, { method: 'DELETE' })

      // Actualizar lista local
      generations.value = generations.value.filter(g => g.id !== id)

      return true
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al eliminar generación'
      console.error('Error deleting generation:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    // Estado
    generations,
    currentGeneration,
    stats,
    pagination,
    loading,
    error,

    // Métodos
    clearError,
    fetchGenerations,
    fetchStats,
    fetchGeneration,
    deleteGeneration,
  }
}

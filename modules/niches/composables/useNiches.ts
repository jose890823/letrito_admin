import { ref } from 'vue'
import type { Niche, CreateNicheDto, UpdateNicheDto, NicheListResponse, NicheResponse } from '../types'

/**
 * Composable para gestionar nichos
 */
export const useNiches = () => {
  const niches = ref<Niche[]>([])
  const currentNiche = ref<Niche | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  /**
   * Obtener todos los nichos (incluyendo inactivos)
   */
  const fetchNiches = async (): Promise<Niche[]> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheListResponse>('/api/admin/niches')

      if (response.success) {
        niches.value = response.data
        return response.data
      }

      throw new Error('Error al obtener nichos')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al obtener nichos'
      error.value = message
      console.error('Error fetching niches:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener un nicho por ID
   */
  const fetchNiche = async (id: string): Promise<Niche | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheResponse>(`/api/admin/niches/${id}`)

      if (response.success) {
        currentNiche.value = response.data
        return response.data
      }

      throw new Error('Error al obtener nicho')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al obtener nicho'
      error.value = message
      console.error('Error fetching niche:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Crear un nuevo nicho
   */
  const createNiche = async (data: CreateNicheDto): Promise<Niche | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheResponse>('/api/admin/niches', {
        method: 'POST',
        body: data,
      })

      if (response.success) {
        // Agregar a la lista local
        niches.value.push(response.data)
        return response.data
      }

      throw new Error('Error al crear nicho')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al crear nicho'
      error.value = message
      console.error('Error creating niche:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Actualizar un nicho
   */
  const updateNiche = async (id: string, data: UpdateNicheDto): Promise<Niche | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheResponse>(`/api/admin/niches/${id}`, {
        method: 'PUT',
        body: data,
      })

      if (response.success) {
        // Actualizar en la lista local
        const index = niches.value.findIndex((n) => n.id === id)
        if (index !== -1) {
          niches.value[index] = response.data
        }
        currentNiche.value = response.data
        return response.data
      }

      throw new Error('Error al actualizar nicho')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al actualizar nicho'
      error.value = message
      console.error('Error updating niche:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar/desactivar un nicho
   */
  const deleteNiche = async (id: string): Promise<boolean> => {
    loading.value = true
    error.value = null

    try {
      await $fetch(`/api/admin/niches/${id}`, {
        method: 'DELETE',
      })

      // Remover de la lista local o marcar como inactivo
      const index = niches.value.findIndex((n) => n.id === id)
      if (index !== -1) {
        niches.value[index].isActive = false
      }

      return true
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al eliminar nicho'
      error.value = message
      console.error('Error deleting niche:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * Activar/desactivar un nicho
   */
  const toggleActive = async (id: string): Promise<Niche | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheResponse>(`/api/admin/niches/${id}/toggle`, {
        method: 'PATCH',
      })

      if (response.success) {
        // Actualizar en la lista local
        const index = niches.value.findIndex((n) => n.id === id)
        if (index !== -1) {
          niches.value[index] = response.data
        }
        return response.data
      }

      throw new Error('Error al cambiar estado del nicho')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al cambiar estado'
      error.value = message
      console.error('Error toggling niche:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Reordenar nichos
   */
  const reorderNiches = async (orderedIds: string[]): Promise<Niche[] | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<NicheListResponse>('/api/admin/niches/reorder', {
        method: 'POST',
        body: { orderedIds },
      })

      if (response.success) {
        niches.value = response.data
        return response.data
      }

      throw new Error('Error al reordenar nichos')
    } catch (e: any) {
      const message = e.data?.error?.message || e.message || 'Error al reordenar'
      error.value = message
      console.error('Error reordering niches:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Limpiar error
   */
  const clearError = () => {
    error.value = null
  }

  return {
    // Estado
    niches,
    currentNiche,
    loading,
    error,
    // Métodos
    fetchNiches,
    fetchNiche,
    createNiche,
    updateNiche,
    deleteNiche,
    toggleActive,
    reorderNiches,
    clearError,
  }
}

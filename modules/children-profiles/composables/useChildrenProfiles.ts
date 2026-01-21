import { ref } from 'vue'
import type {
  ChildProfile,
  CreateChildProfileDto,
  UpdateChildProfileDto,
  ChildProfileFilters,
  PaginatedChildProfiles,
} from '../types'
import { useAuth } from '~/modules/auth/composables/useAuth'

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

/**
 * Composable para gestionar perfiles de niños
 */
export const useChildrenProfiles = () => {
  const { accessToken, refreshAccessToken, logout } = useAuth()

  // Estado
  const children = ref<ChildProfile[]>([])
  const currentChild = ref<ChildProfile | null>(null)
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
   * Ejecutar petición con manejo de 401 (intenta refrescar token y reintentar)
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
        console.log('Token expirado en children-profiles, intentando refrescar...')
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
   * Listar perfiles de niños con filtros y paginación
   */
  const fetchChildren = async (filters?: ChildProfileFilters) => {
    loading.value = true
    error.value = null

    try {
      const params = {
        page: filters?.page || page.value,
        limit: filters?.limit || limit.value,
        ...(filters?.search && { search: filters.search }),
        ...(filters?.userId && { userId: filters.userId }),
        ...(filters?.sortBy && { sortBy: filters.sortBy }),
        ...(filters?.sortOrder && { sortOrder: filters.sortOrder }),
      }

      const response = await fetchWithAuth<ApiResponse<PaginatedChildProfiles>>(
        '/api/admin/children-profiles',
        {
          method: 'GET',
          params,
        }
      )

      if (response.success && response.data) {
        children.value = response.data.data || []
        total.value = response.data.meta?.total || 0
        page.value = response.data.meta?.page || 1
        limit.value = response.data.meta?.limit || 10
      } else {
        children.value = []
        total.value = 0
      }

      return response
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener perfiles de niños'
      console.error('Error fetching children profiles:', e)
      children.value = []
      total.value = 0
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener un perfil de niño por ID
   */
  const fetchChild = async (id: string): Promise<ChildProfile | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ChildProfile>>(
        `/api/admin/children-profiles/${id}`,
        {
          method: 'GET',
        }
      )

      if (response.success && response.data) {
        currentChild.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al obtener perfil de niño'
      console.error('Error fetching child profile:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Crear un nuevo perfil de niño
   */
  const createChild = async (data: CreateChildProfileDto): Promise<ChildProfile | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ChildProfile>>(
        '/api/admin/children-profiles',
        {
          method: 'POST',
          body: data,
        }
      )

      if (response.success && response.data) {
        children.value.unshift(response.data)
        total.value += 1
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al crear perfil de niño'
      console.error('Error creating child profile:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Actualizar un perfil de niño
   */
  const updateChild = async (id: string, data: UpdateChildProfileDto): Promise<ChildProfile | null> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<ChildProfile>>(
        `/api/admin/children-profiles/${id}`,
        {
          method: 'PUT',
          body: data,
        }
      )

      if (response.success && response.data) {
        const index = children.value.findIndex((c) => c.id === id)
        if (index !== -1) {
          children.value[index] = response.data
        }
        currentChild.value = response.data
        return response.data
      }

      return null
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al actualizar perfil de niño'
      console.error('Error updating child profile:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar un perfil de niño
   */
  const deleteChild = async (id: string): Promise<boolean> => {
    loading.value = true
    error.value = null

    try {
      const response = await fetchWithAuth<ApiResponse<void>>(
        `/api/admin/children-profiles/${id}`,
        {
          method: 'DELETE',
        }
      )

      if (response.success) {
        children.value = children.value.filter((c) => c.id !== id)
        total.value -= 1
        return true
      }

      return false
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al eliminar perfil de niño'
      console.error('Error deleting child profile:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener perfiles por usuario
   */
  const fetchChildrenByUser = async (userId: string) => {
    return await fetchChildren({ userId })
  }

  /**
   * Limpiar estado
   */
  const clearError = () => {
    error.value = null
  }

  const resetState = () => {
    children.value = []
    currentChild.value = null
    error.value = null
    total.value = 0
    page.value = 1
  }

  return {
    // Estado
    children,
    currentChild,
    loading,
    error,
    total,
    page,
    limit,
    // Métodos
    fetchChildren,
    fetchChild,
    createChild,
    updateChild,
    deleteChild,
    fetchChildrenByUser,
    clearError,
    resetState,
  }
}

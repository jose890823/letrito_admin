import { ref } from 'vue'
import type {
  ContactMessage,
  ContactStats,
  ContactMessagesResponse,
  ContactMessageStatus,
} from '../types'

export function useContact() {
  const toast = useToast()

  const messages = ref<ContactMessage[]>([])
  const stats = ref<ContactStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  })

  const clearError = () => {
    error.value = null
  }

  // Obtener mensajes
  const fetchMessages = async (
    page: number = 1,
    status?: ContactMessageStatus
  ) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      params.append('page', page.toString())
      params.append('limit', pagination.value.limit.toString())
      if (status) params.append('status', status)

      const response = await $fetch<{ data: ContactMessagesResponse }>(
        `/api/admin/contact?${params.toString()}`
      )

      if (response.data) {
        messages.value = response.data.messages
        pagination.value = {
          page: response.data.page,
          limit: pagination.value.limit,
          total: response.data.total,
          totalPages: response.data.totalPages,
        }
      }
    } catch (err: any) {
      error.value = err?.data?.message || 'Error al cargar mensajes'
      toast.error('Error', error.value!)
    } finally {
      loading.value = false
    }
  }

  // Obtener estadisticas
  const fetchStats = async () => {
    try {
      const response = await $fetch<{ data: ContactStats }>(
        '/api/admin/contact/stats'
      )
      if (response.data) {
        stats.value = response.data
      }
    } catch (err: any) {
      console.error('Error al cargar estadisticas:', err)
    }
  }

  // Obtener mensaje por ID
  const fetchMessage = async (id: string): Promise<ContactMessage | null> => {
    try {
      const response = await $fetch<{ data: ContactMessage }>(
        `/api/admin/contact/${id}`
      )
      return response.data || null
    } catch (err: any) {
      error.value = err?.data?.message || 'Error al cargar mensaje'
      toast.error('Error', error.value!)
      return null
    }
  }

  // Actualizar estado
  const updateStatus = async (
    id: string,
    status: ContactMessageStatus
  ): Promise<boolean> => {
    try {
      await $fetch(`/api/admin/contact/${id}/status`, {
        method: 'PATCH',
        body: { status },
      })

      // Actualizar en la lista local
      const index = messages.value.findIndex((m) => m.id === id)
      if (index !== -1) {
        messages.value[index].status = status
      }

      toast.success('Estado actualizado')
      await fetchStats()
      return true
    } catch (err: any) {
      error.value = err?.data?.message || 'Error al actualizar estado'
      toast.error('Error', error.value!)
      return false
    }
  }

  // Responder mensaje
  const replyMessage = async (id: string, reply: string): Promise<boolean> => {
    try {
      const response = await $fetch<{ data: ContactMessage }>(
        `/api/admin/contact/${id}/reply`,
        {
          method: 'POST',
          body: { reply },
        }
      )

      // Actualizar en la lista local
      if (response.data) {
        const index = messages.value.findIndex((m) => m.id === id)
        if (index !== -1) {
          messages.value[index] = response.data
        }
      }

      toast.success('Respuesta enviada', 'El usuario recibira un email con tu respuesta')
      await fetchStats()
      return true
    } catch (err: any) {
      error.value = err?.data?.message || 'Error al enviar respuesta'
      toast.error('Error', error.value!)
      return false
    }
  }

  // Eliminar mensaje
  const deleteMessage = async (id: string): Promise<boolean> => {
    try {
      await $fetch(`/api/admin/contact/${id}`, {
        method: 'DELETE',
      })

      // Remover de la lista local
      messages.value = messages.value.filter((m) => m.id !== id)

      toast.success('Mensaje eliminado')
      await fetchStats()
      return true
    } catch (err: any) {
      error.value = err?.data?.message || 'Error al eliminar mensaje'
      toast.error('Error', error.value!)
      return false
    }
  }

  return {
    messages,
    stats,
    loading,
    error,
    pagination,
    clearError,
    fetchMessages,
    fetchStats,
    fetchMessage,
    updateStatus,
    replyMessage,
    deleteMessage,
  }
}

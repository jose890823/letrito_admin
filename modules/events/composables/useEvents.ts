import { ref } from 'vue'
import type {
  Event,
  EventsListResponse,
  EventsStats,
  EventsFilters,
  TimelineEntry,
  EventTypeOption,
} from '../types'

export function useEvents() {
  const events = ref<Event[]>([])
  const currentEvent = ref<Event | null>(null)
  const stats = ref<EventsStats | null>(null)
  const timeline = ref<TimelineEntry[]>([])
  const eventTypes = ref<EventTypeOption[]>([])
  const pagination = ref({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const clearError = () => {
    error.value = null
  }

  /**
   * Obtener lista de eventos con filtros
   */
  const fetchEvents = async (filters: EventsFilters = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()

      if (filters.page) params.append('page', String(filters.page))
      if (filters.limit) params.append('limit', String(filters.limit))
      if (filters.eventType) params.append('eventType', filters.eventType)
      if (filters.userId) params.append('userId', filters.userId)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)

      const queryString = params.toString()
      const url = queryString
        ? `/api/admin/events?${queryString}`
        : '/api/admin/events'

      const response = await $fetch<{ data: EventsListResponse }>(url)

      if (response.data) {
        events.value = response.data.data
        pagination.value = response.data.pagination
      }

      return events.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar eventos'
      console.error('Error fetching events:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener estadísticas de eventos
   */
  const fetchStats = async (days: number = 7) => {
    try {
      const response = await $fetch<{ data: EventsStats }>(
        `/api/admin/events/stats?days=${days}`
      )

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
   * Obtener timeline de actividad
   */
  const fetchTimeline = async (days: number = 7) => {
    try {
      const response = await $fetch<{ data: TimelineEntry[] }>(
        `/api/admin/events/timeline?days=${days}`
      )

      if (response.data) {
        timeline.value = response.data
      }

      return timeline.value
    } catch (e: any) {
      console.error('Error fetching timeline:', e)
      return []
    }
  }

  /**
   * Obtener tipos de eventos
   */
  const fetchEventTypes = async () => {
    try {
      const response = await $fetch<{ data: EventTypeOption[] }>(
        '/api/admin/events/types'
      )

      if (response.data) {
        eventTypes.value = response.data
      }

      return eventTypes.value
    } catch (e: any) {
      console.error('Error fetching event types:', e)
      return []
    }
  }

  /**
   * Obtener un evento por ID
   */
  const fetchEvent = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<{ data: Event }>(`/api/admin/events/${id}`)

      if (response.data) {
        currentEvent.value = response.data
      }

      return currentEvent.value
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al cargar evento'
      console.error('Error fetching event:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar un evento
   */
  const deleteEvent = async (id: string) => {
    loading.value = true
    error.value = null

    try {
      await ($fetch as Function)(`/api/admin/events/${id}`, { method: 'DELETE' })

      // Actualizar lista local
      events.value = events.value.filter(e => e.id !== id)

      return true
    } catch (e: any) {
      error.value = e.data?.message || e.message || 'Error al eliminar evento'
      console.error('Error deleting event:', e)
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    // Estado
    events,
    currentEvent,
    stats,
    timeline,
    eventTypes,
    pagination,
    loading,
    error,

    // Métodos
    clearError,
    fetchEvents,
    fetchStats,
    fetchTimeline,
    fetchEventTypes,
    fetchEvent,
    deleteEvent,
  }
}

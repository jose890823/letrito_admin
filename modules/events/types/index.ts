export type EventType =
  | 'onboarding_started'
  | 'onboarding_niche_selected'
  | 'onboarding_platform_selected'
  | 'onboarding_completed'
  | 'generation_created'
  | 'generation_viewed'
  | 'generation_used'
  | 'streak_check_in'
  | 'streak_broken'
  | 'streak_milestone'
  | 'subscription_started'
  | 'subscription_cancelled'
  | 'subscription_renewed'
  | 'trial_started'
  | 'trial_ended'
  | 'user_login'
  | 'user_logout'
  | 'profile_updated'

export interface Event {
  id: string
  userId: string
  userName: string
  userEmail: string
  eventType: EventType
  metadata: Record<string, any> | null
  createdAt: string
}

export interface EventTypeOption {
  value: EventType
  label: string
}

export interface EventsByType {
  eventType: EventType
  count: number
}

export interface TimelineEntry {
  date: string
  count: number
}

export interface EventsStats {
  totalEvents: number
  eventsToday: number
  eventsPeriod: number
  periodDays: number
  uniqueActiveUsers: number
  byEventType: EventsByType[]
  byCategory: {
    onboarding: number
    generations: number
    streaks: number
    subscriptions: number
    users: number
  }
}

export interface EventsListResponse {
  data: Event[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface EventsFilters {
  page?: number
  limit?: number
  eventType?: EventType
  userId?: string
  startDate?: string
  endDate?: string
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  onboarding_started: 'Onboarding Iniciado',
  onboarding_niche_selected: 'Nicho Seleccionado',
  onboarding_platform_selected: 'Plataforma Seleccionada',
  onboarding_completed: 'Onboarding Completado',
  generation_created: 'Generación Creada',
  generation_viewed: 'Generación Vista',
  generation_used: 'Generación Usada',
  streak_check_in: 'Check-in de Racha',
  streak_broken: 'Racha Rota',
  streak_milestone: 'Logro de Racha',
  subscription_started: 'Suscripción Iniciada',
  subscription_cancelled: 'Suscripción Cancelada',
  subscription_renewed: 'Suscripción Renovada',
  trial_started: 'Trial Iniciado',
  trial_ended: 'Trial Finalizado',
  user_login: 'Inicio de Sesión',
  user_logout: 'Cierre de Sesión',
  profile_updated: 'Perfil Actualizado',
}

export const EVENT_TYPE_COLORS: Record<string, string> = {
  onboarding: 'bg-blue-100 text-blue-800',
  generation: 'bg-green-100 text-green-800',
  streak: 'bg-orange-100 text-orange-800',
  subscription: 'bg-purple-100 text-purple-800',
  trial: 'bg-cyan-100 text-cyan-800',
  user: 'bg-gray-100 text-gray-800',
  profile: 'bg-pink-100 text-pink-800',
}

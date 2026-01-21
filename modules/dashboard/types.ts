export interface DashboardStats {
  users: {
    total: number
    today: number
    period: number
    active: number
  }
  subscriptions: {
    total: number
    active: number
    trial: number
    cancelledPeriod: number
  }
  generations: {
    total: number
    today: number
    period: number
  }
  streaks: {
    total: number
    activeToday: number
    average: number
  }
  events: {
    today: number
    period: number
  }
  niches: {
    total: number
    active: number
  }
  periodDays: number
  timeline: TimelineEntry[]
  recentUsers: RecentUser[]
  recentSubscriptions: RecentSubscription[]
}

export interface TimelineEntry {
  date: string
  count: number
}

export interface RecentUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface RecentSubscription {
  id: string
  userName: string
  userEmail: string
  planType: string
  status: string
  createdAt: string
}

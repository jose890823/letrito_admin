export interface DashboardStats {
  users: {
    total: number
    today: number
    period: number
    active: number
    premium: number
    free: number
  }
  children: {
    total: number
    today: number
    period: number
  }
  usage: {
    activeToday: number
    activePeriod: number
    avgSessionMinutes: number
    totalStars: number
  }
  events: {
    today: number
    period: number
  }
  periodDays: number
  timeline: TimelineEntry[]
  recentUsers: RecentUser[]
  recentChildren: RecentChild[]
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
  isPremium?: boolean
}

export interface RecentChild {
  id: string
  name: string
  parentName: string
  parentEmail: string
  currentLevel: number
  totalStars: number
  createdAt: string
}

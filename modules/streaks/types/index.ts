export interface Streak {
  id: string
  userId: string
  userName: string
  userEmail: string
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
  streakStartDate: string | null
  totalDaysActive: number
  achievements: string[]
  createdAt: string
  updatedAt: string
}

export interface StreakDetail extends Streak {
  nextAchievement: {
    key: string
    name: string
    daysRequired: number
    daysRemaining: number
  } | null
}

export interface LeaderboardEntry {
  rank: number
  id: string
  userId: string
  userName: string
  userEmail: string
  currentStreak: number
  longestStreak: number
  totalDaysActive: number
  lastActiveDate: string | null
}

export interface AchievementDistribution {
  key: string
  name: string
  days: number
  usersUnlocked: number
}

export interface StreakDistribution {
  label: string
  count: number
}

export interface StreaksStats {
  totalUsers: number
  activeToday: number
  activeYesterday: number
  averageCurrentStreak: string
  averageLongestStreak: string
  maxCurrentStreak: number
  maxLongestStreak: number
  totalActivityDays: number
  achievementDistribution: AchievementDistribution[]
  streakDistribution: StreakDistribution[]
}

export interface StreaksListResponse {
  data: Streak[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface StreaksFilters {
  page?: number
  limit?: number
  minStreak?: number
  sortBy?: 'currentStreak' | 'longestStreak' | 'totalDaysActive' | 'lastActiveDate'
  sortOrder?: 'ASC' | 'DESC'
}

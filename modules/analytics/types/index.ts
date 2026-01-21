export interface DailyUsage {
  id: string
  childProfileId: string
  date: string
  totalMinutes: number
  sessionCount: number
  levelsCompleted: number
  starsEarned: number
  correctExercises: number
  incorrectExercises: number
}

export interface WeeklyReport {
  childName: string
  childId: string
  weekNumber: number
  year: number
  stats: {
    totalMinutes: number
    totalSessions: number
    levelsCompleted: number
    starsEarned: number
    averageAccuracy: number
    activeDays: number
    lettersLearned: number
  }
}

export interface GlobalAnalytics {
  activeToday: number
  activeWeek: number
  activeMonth: number
  avgSessionMinutes: number
  totalStars: number
  totalLevelsCompleted: number
  topChildren: TopChild[]
  usageByDay: DayUsage[]
}

export interface TopChild {
  id: string
  name: string
  parentName: string
  totalStars: number
  currentLevel: number
  totalMinutes: number
}

export interface DayUsage {
  date: string
  activeUsers: number
  totalMinutes: number
  sessions: number
}

export interface ChildAnalytics {
  childId: string
  childName: string
  parentName: string
  summary: {
    totalSessions: number
    totalMinutes: number
    avgSessionMinutes: number
    levelsCompleted: number
    totalStars: number
    lettersLearned: number
    accuracy: number
  }
  dailyUsage: DailyUsage[]
  weeklyReports: WeeklyReport[]
}

export interface AnalyticsFilters {
  startDate?: string
  endDate?: string
  childId?: string
  days?: number
}

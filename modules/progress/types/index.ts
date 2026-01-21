// Element types
export type ElementType = 'letter' | 'syllable' | 'word'
export type SkillType = 'reading' | 'writing'
export type MasteryLevel = 'not_started' | 'learning' | 'practicing' | 'mastered'

// Progress entry
export interface ProgressEntry {
  id: string
  childProfileId: string
  childProfile?: {
    id: string
    name: string
    avatarUrl?: string | null
    parent?: {
      id: string
      firstName: string
      lastName: string
      email: string
    } | null
  } | null
  elementType: ElementType
  elementId: string
  skillType: SkillType
  totalAttempts: number
  correctAttempts: number
  accuracyPercentage: number
  masteryLevel: MasteryLevel
  currentStreak: number
  bestStreak: number
  masteredAt: string | null
  lastPracticedAt: string | null
  createdAt: string
}

// Learning session
export interface LearningSession {
  id: string
  childProfileId: string
  childProfile?: {
    id: string
    name: string
    avatarUrl?: string | null
    parent?: {
      id: string
      firstName: string
      lastName: string
      email: string
    } | null
  } | null
  sessionDate: string
  durationMinutes: number
  exercisesCompleted: number
  correctCount: number
  accuracyPercentage: number
  focusArea: string | null
  createdAt: string
}

// Category summary
export interface CategorySummary {
  totalElements: number
  startedElements: number
  masteredElements: number
  readingLevel: number
  writingLevel: number
  avgReadingAccuracy: number
  avgWritingAccuracy: number
}

// Progress summary
export interface ProgressSummary {
  childProfileId: string
  letters: CategorySummary
  syllables: CategorySummary
  words: CategorySummary
  overallLevel: number
  totalXp: number
  xpForNextLevel: number
  totalMastered: number
  lastActivity: string | null
}

// Child level
export interface ChildLevel {
  childProfileId: string
  lettersReadingLevel: number
  lettersWritingLevel: number
  syllablesReadingLevel: number
  syllablesWritingLevel: number
  wordsReadingLevel: number
  wordsWritingLevel: number
  overallLevel: number
  totalXp: number
  xpForNextLevel: number
  averageLevel: number
  lettersMastered: number
  syllablesMastered: number
  wordsMastered: number
  totalMastered: number
}

// Daily activity
export interface DailyActivity {
  date: string
  minutesPracticed: number
  exercisesCompleted: number
  accuracyPercentage: number
  newElementsLearned: number
  practiced: boolean
}

// Weekly activity
export interface WeeklyActivity {
  childProfileId: string
  weekStartDate: string
  weekEndDate: string
  dailyActivity: DailyActivity[]
  activeDays: number
  totalMinutes: number
  totalExercises: number
  averageAccuracy: number
  currentStreak: number
}

// Session history item
export interface SessionHistoryItem {
  id: string
  sessionDate: string
  durationMinutes: number
  exercisesCompleted: number
  accuracyPercentage: number
  focusArea: string | null
  createdAt: string
}

// Session history response
export interface SessionHistory {
  childProfileId: string
  sessions: SessionHistoryItem[]
  total: number
  page: number
  limit: number
}

// Element progress summary
export interface ElementProgress {
  elementId: string
  readingAccuracy: number
  readingMastery: MasteryLevel
  writingAccuracy: number
  writingMastery: MasteryLevel
  totalAttempts: number
  lastPracticedAt: string | null
}

// Timeline event
export interface TimelineEvent {
  date: string
  eventType: string
  description: string
  metadata?: {
    elementType?: ElementType
    elementId?: string
    skillType?: SkillType
  }
}

// Timeline response
export interface Timeline {
  childProfileId: string
  events: TimelineEvent[]
  total: number
}

// Global progress statistics
export interface ProgressStats {
  totalProgress: number
  totalSessions: number
  uniqueChildren: number
  masteryLevels: {
    not_started: number
    learning: number
    practicing: number
    mastered: number
  }
  sessionsToday: number
  sessionsThisWeek: number
  averageAccuracy: number
  totalExercises: number
  totalMinutes: number
  byElementType: {
    letter: { total: number; mastered: number }
    syllable: { total: number; mastered: number }
    word: { total: number; mastered: number }
  }
}

// Filters
export interface ProgressFilters {
  page?: number
  limit?: number
  childProfileId?: string
  elementType?: ElementType
  masteryLevel?: MasteryLevel
  sortBy?: string
  sortOrder?: 'ASC' | 'DESC'
}

export interface SessionFilters {
  page?: number
  limit?: number
  childProfileId?: string
  sortBy?: string
  sortOrder?: 'ASC' | 'DESC'
}

// Pagination
export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedProgress {
  data: ProgressEntry[]
  meta: PaginationMeta
}

export interface PaginatedSessions {
  data: LearningSession[]
  meta: PaginationMeta
}

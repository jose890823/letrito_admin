export interface ChildSettings {
  dailyTimeLimit?: number
  allowedHours?: {
    start: string
    end: string
  }
  soundEnabled: boolean
  ttsEnabled: boolean
  musicEnabled: boolean
  hapticEnabled: boolean
}

export interface ChildProfile {
  id: string
  parentId: string
  name: string
  avatarId?: string | null
  avatarUrl?: string | null
  birthDate?: string | null
  age?: number | null
  settings?: ChildSettings
  isActive: boolean
  lastPlayedAt?: string | null
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
  // Relations
  parent?: {
    id: string
    firstName: string
    lastName: string
    email: string
    fullName: string
  } | null
}

export interface CreateChildProfileDto {
  userId: string
  name: string
  avatarUrl?: string
  birthDate?: string
}

export interface UpdateChildProfileDto {
  name?: string
  avatarUrl?: string
  birthDate?: string
  isActive?: boolean
}

export interface ChildProfileFilters {
  search?: string
  userId?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'ASC' | 'DESC'
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedChildProfiles {
  data: ChildProfile[]
  meta: PaginationMeta
}

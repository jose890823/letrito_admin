export type GenerationStatus = 'generated' | 'viewed' | 'used'

export interface Generation {
  id: string
  userId: string
  userName: string
  userEmail: string
  nicheId: string
  nicheName: string
  nicheColor: string
  nicheIcon: string
  generatedDate: string
  hook: string
  script: string
  format: string
  cta: string
  platform: string
  status: GenerationStatus
  metadata: Record<string, any> | null
  createdAt: string
  updatedAt: string
}

export interface GenerationsPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface GenerationsListResponse {
  data: Generation[]
  pagination: GenerationsPagination
}

export interface GenerationsStats {
  total: number
  today: number
  last7Days: number
  last30Days: number
  usageRate: string
  byStatus: Record<string, number>
  byPlatform: Record<string, number>
  topNiches: Array<{
    name: string
    color: string
    count: number
  }>
}

export interface GenerationsFilters {
  page?: number
  limit?: number
  status?: GenerationStatus
  nicheId?: string
  userId?: string
  platform?: string
  startDate?: string
  endDate?: string
}

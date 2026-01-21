/**
 * Tipos para el módulo de nichos
 */

export interface Niche {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  color: string
  promptTemplate: string
  toneKeywords: string[] | null
  forbiddenPhrases: string[] | null
  exampleContent: string | null
  maxHookLength: number
  maxScriptLength: number
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateNicheDto {
  name: string
  slug: string
  description: string
  icon?: string
  color?: string
  promptTemplate: string
  toneKeywords?: string[]
  forbiddenPhrases?: string[]
  exampleContent?: string
  maxHookLength?: number
  maxScriptLength?: number
  sortOrder?: number
  isActive?: boolean
}

export interface UpdateNicheDto {
  name?: string
  slug?: string
  description?: string
  icon?: string
  color?: string
  promptTemplate?: string
  toneKeywords?: string[]
  forbiddenPhrases?: string[]
  exampleContent?: string
  maxHookLength?: number
  maxScriptLength?: number
  sortOrder?: number
  isActive?: boolean
}

export interface NicheListResponse {
  success: boolean
  data: Niche[]
  message?: string
}

export interface NicheResponse {
  success: boolean
  data: Niche
  message?: string
}

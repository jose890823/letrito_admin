export type ContactMessageStatus = 'pending' | 'read' | 'replied' | 'archived'

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  ipAddress?: string
  userAgent?: string
  status: ContactMessageStatus
  adminReply?: string
  repliedAt?: string
  repliedById?: string
  userId?: string
  user?: {
    id: string
    email: string
    firstName: string
    lastName: string
  }
  createdAt: string
  updatedAt: string
}

export interface ContactStats {
  total: number
  pending: number
  read: number
  replied: number
  archived: number
  todayCount: number
}

export interface ContactMessagesResponse {
  messages: ContactMessage[]
  total: number
  page: number
  totalPages: number
}

export const STATUS_LABELS: Record<ContactMessageStatus, string> = {
  pending: 'Pendiente',
  read: 'Leido',
  replied: 'Respondido',
  archived: 'Archivado',
}

export const STATUS_COLORS: Record<ContactMessageStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  read: 'bg-blue-100 text-blue-800',
  replied: 'bg-green-100 text-green-800',
  archived: 'bg-gray-100 text-gray-800',
}

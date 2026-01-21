/**
 * Tipos para el módulo de pagos
 */

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled'

export type PaymentProvider = 'stripe' | 'paypal' | 'manual'

export interface Payment {
  id: string
  userId: string
  subscriptionId: string | null
  amount: string
  currency: string
  status: PaymentStatus
  provider: PaymentProvider
  transactionId: string | null
  invoiceNumber: string | null
  description: string | null
  paidAt: string | null
  errorMessage: string | null
  refundedAt: string | null
  refundAmount: string | null
  metadata: Record<string, any> | null
  createdAt: string
  updatedAt: string
  // Relaciones
  user?: {
    id: string
    email: string
    firstName: string
    lastName: string
  }
  subscription?: {
    id: string
    planType: string
    status: string
  }
}

export interface PaymentFilters {
  status?: PaymentStatus
  provider?: PaymentProvider
  page?: number
  limit?: number
  userId?: string
  dateFrom?: string
  dateTo?: string
}

export interface PaymentListResponse {
  success: boolean
  message: string
  data: Payment[]
  meta?: {
    total: number
    page: number
    limit: number
  }
}

export interface PaymentResponse {
  success: boolean
  message: string
  data: Payment
}

export interface RefundPaymentDto {
  amount?: number
  reason?: string
}

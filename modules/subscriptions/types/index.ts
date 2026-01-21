/**
 * Tipos para el módulo de suscripciones
 */

export type SubscriptionStatus =
  | 'pending_payment'
  | 'active'
  | 'cancelled'
  | 'past_due'
  | 'suspended'
  | 'expired'

export type SubscriptionPlan = 'basic' | 'pro' | 'enterprise'

export type PaymentMethod = 'stripe' | 'paypal' | 'manual'

export interface Subscription {
  id: string
  userId: string
  planId: string | null
  planType: SubscriptionPlan
  status: SubscriptionStatus
  monthlyPrice: string
  currency: string
  initialPaymentType: string
  initialPaymentAmount: string
  initialPaymentStatus: string
  installmentsPaid: number
  totalInstallments: number
  installmentAmount: string
  nextInstallmentDate: string | null
  paymentMethod: PaymentMethod
  stripeSubscriptionId: string | null
  stripeCustomerId: string | null
  stripePaymentMethodId: string | null
  stripeCheckoutSessionId: string | null
  startDate: string | null
  nextBillingDate: string | null
  cancelledAt: string | null
  cancellationReason: string | null
  expiresAt: string | null
  contractSigned: boolean
  contractSignedAt: string | null
  docusignEnvelopeId: string | null
  contractUrl: string | null
  notes: string | null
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
}

export interface SubscriptionFilters {
  status?: SubscriptionStatus
  planType?: SubscriptionPlan
  page?: number
  limit?: number
  search?: string
}

export interface SubscriptionListResponse {
  success: boolean
  message: string
  data: Subscription[]
  meta?: {
    total: number
    page: number
    limit: number
  }
}

export interface SubscriptionResponse {
  success: boolean
  message: string
  data: Subscription
}

export interface CancelSubscriptionDto {
  reason?: string
  feedback?: string
  cancelAtPeriodEnd?: boolean
}

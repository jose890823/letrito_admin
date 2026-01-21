<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Subscription, SubscriptionStatus } from '~/modules/subscriptions/types'
import type { ColumnDef } from '~/components/shared/DataTable/types'
import { useSubscriptions } from '~/modules/subscriptions/composables/useSubscriptions'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog'
import { Textarea } from '~/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  subscriptions,
  loading,
  error,
  total,
  page,
  limit,
  fetchSubscriptions,
  cancelSubscription,
  getStats,
  clearError,
} = useSubscriptions()

// Estado local
const statusFilter = ref<string>('all')
const showCancelDialog = ref(false)
const subscriptionToCancel = ref<Subscription | null>(null)
const cancelReason = ref('')
const cancelling = ref(false)
const stats = ref({
  total: 0,
  active: 0,
  cancelled: 0,
  pendingPayment: 0,
  pastDue: 0,
  mrr: 0,
})

// Definir columnas de la tabla
const columns: ColumnDef<Subscription>[] = [
  {
    key: 'user',
    label: 'Usuario',
    sortable: false,
  },
  {
    key: 'planType',
    label: 'Plan',
    sortable: true,
  },
  {
    key: 'status',
    label: 'Estado',
    sortable: true,
  },
  {
    key: 'monthlyPrice',
    label: 'Precio',
    sortable: true,
  },
  {
    key: 'nextBillingDate',
    label: 'Próximo cobro',
    sortable: true,
  },
  {
    key: 'createdAt',
    label: 'Creado',
    sortable: true,
  },
  {
    key: 'actions',
    label: 'Acciones',
    sortable: false,
    align: 'center',
    width: '150px',
  },
]

// Filtrar suscripciones
const filteredSubscriptions = computed(() => {
  let filtered = [...subscriptions.value]

  if (statusFilter.value !== 'all') {
    filtered = filtered.filter((s) => s.status === statusFilter.value)
  }

  return filtered
})

// Cargar datos al montar
onMounted(async () => {
  await Promise.all([loadSubscriptions(), loadStats()])
})

// Cargar suscripciones
const loadSubscriptions = async () => {
  try {
    await fetchSubscriptions({
      page: page.value,
      limit: limit.value,
      status: statusFilter.value !== 'all' ? statusFilter.value as SubscriptionStatus : undefined,
    })
  } catch (e) {
    console.error('Error loading subscriptions:', e)
  }
}

// Cargar estadísticas
const loadStats = async () => {
  try {
    stats.value = await getStats()
  } catch (e) {
    console.error('Error loading stats:', e)
  }
}

// Manejar cambio de página
const handlePageChange = async (newPage: number) => {
  page.value = newPage
  await loadSubscriptions()
}

// Manejar cambio de filtro
const handleFilterChange = async () => {
  page.value = 1
  await loadSubscriptions()
}

// Confirmar cancelación
const confirmCancel = (subscription: Subscription) => {
  subscriptionToCancel.value = subscription
  cancelReason.value = ''
  showCancelDialog.value = true
}

// Cancelar suscripción
const handleCancel = async () => {
  if (!subscriptionToCancel.value) return

  cancelling.value = true
  try {
    await cancelSubscription(subscriptionToCancel.value.id, {
      reason: cancelReason.value || 'Cancelado por administrador',
    })
    showCancelDialog.value = false
    subscriptionToCancel.value = null
    await Promise.all([loadSubscriptions(), loadStats()])
  } catch (e) {
    console.error('Error canceling subscription:', e)
  } finally {
    cancelling.value = false
  }
}

// Cerrar diálogo
const closeCancelDialog = () => {
  showCancelDialog.value = false
  subscriptionToCancel.value = null
}

// Obtener variante de badge según estado
const getStatusBadgeVariant = (status: SubscriptionStatus) => {
  switch (status) {
    case 'active':
      return 'default'
    case 'pending_payment':
      return 'secondary'
    case 'past_due':
      return 'destructive'
    case 'cancelled':
      return 'outline'
    case 'suspended':
      return 'destructive'
    case 'expired':
      return 'outline'
    default:
      return 'outline'
  }
}

// Obtener texto del estado
const getStatusText = (status: SubscriptionStatus) => {
  switch (status) {
    case 'active':
      return 'Activa'
    case 'pending_payment':
      return 'Pago pendiente'
    case 'past_due':
      return 'Vencida'
    case 'cancelled':
      return 'Cancelada'
    case 'suspended':
      return 'Suspendida'
    case 'expired':
      return 'Expirada'
    default:
      return status
  }
}

// Obtener texto del plan
const getPlanText = (plan: string) => {
  switch (plan) {
    case 'basic':
      return 'Básico'
    case 'pro':
      return 'Pro'
    case 'enterprise':
      return 'Empresa'
    default:
      return plan
  }
}

// Formatear fecha
const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// Formatear precio
const formatPrice = (price: string, currency: string = 'USD') => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
  }).format(parseFloat(price))
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Suscripciones</h1>
        <p class="text-muted-foreground mt-1">
          Gestiona las suscripciones de los usuarios
        </p>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="20" height="14" x="2" y="5" rx="2"/>
            <line x1="2" x2="22" y1="10" y2="10"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.total }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Activas</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ stats.active }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Pago Pendiente</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-yellow-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-yellow-600">{{ stats.pendingPayment }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Canceladas</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" x2="9" y1="9" y2="15"/>
            <line x1="9" x2="15" y1="9" y2="15"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-red-600">{{ stats.cancelled }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">MRR</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" x2="12" y1="2" y2="22"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-cyan-600">${{ stats.mrr.toFixed(2) }}</div>
          <p class="text-xs text-muted-foreground">Ingreso mensual recurrente</p>
        </CardContent>
      </Card>
    </div>

    <!-- Filtros -->
    <div class="bg-card rounded-lg border p-4">
      <div class="flex gap-4 items-center">
        <div class="w-64">
          <Select v-model="statusFilter" @update:model-value="handleFilterChange">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activas</SelectItem>
              <SelectItem value="pending_payment">Pago pendiente</SelectItem>
              <SelectItem value="past_due">Vencidas</SelectItem>
              <SelectItem value="cancelled">Canceladas</SelectItem>
              <SelectItem value="suspended">Suspendidas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
      <div class="flex items-center justify-between">
        <p>{{ error }}</p>
        <Button variant="ghost" size="sm" @click="clearError">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      </div>
    </div>

    <!-- Tabla de suscripciones -->
    <DataTable
      :data="filteredSubscriptions"
      :columns="columns"
      :loading="loading"
      :pagination="{
        page,
        pageSize: limit,
        total,
      }"
      empty-message="No se encontraron suscripciones"
      row-key="id"
      @page-change="handlePageChange"
    >
      <!-- Columna de usuario -->
      <template #cell-user="{ row }">
        <div v-if="row.user">
          <p class="font-medium">{{ row.user.firstName }} {{ row.user.lastName }}</p>
          <p class="text-sm text-muted-foreground">{{ row.user.email }}</p>
        </div>
        <span v-else class="text-muted-foreground">Usuario no disponible</span>
      </template>

      <!-- Columna de plan -->
      <template #cell-planType="{ row }">
        <Badge variant="outline">
          {{ getPlanText(row.planType) }}
        </Badge>
      </template>

      <!-- Columna de estado -->
      <template #cell-status="{ row }">
        <Badge :variant="getStatusBadgeVariant(row.status)">
          {{ getStatusText(row.status) }}
        </Badge>
      </template>

      <!-- Columna de precio -->
      <template #cell-monthlyPrice="{ row }">
        {{ formatPrice(row.monthlyPrice, row.currency) }}
      </template>

      <!-- Columna de próximo cobro -->
      <template #cell-nextBillingDate="{ row }">
        {{ formatDate(row.nextBillingDate) }}
      </template>

      <!-- Columna de creado -->
      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>

      <!-- Columna de acciones -->
      <template #cell-actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <!-- Botón de cancelar (solo si está activa) -->
          <Button
            v-if="row.status === 'active'"
            variant="destructive"
            size="sm"
            @click="confirmCancel(row)"
            title="Cancelar suscripción"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" x2="9" y1="9" y2="15"/>
              <line x1="9" x2="15" y1="9" y2="15"/>
            </svg>
          </Button>

          <!-- Indicador para suscripciones ya canceladas -->
          <span
            v-if="row.status === 'cancelled'"
            class="text-xs text-muted-foreground italic"
          >
            Cancelada
          </span>
        </div>
      </template>
    </DataTable>

    <!-- Diálogo de confirmación de cancelación -->
    <AlertDialog v-model:open="showCancelDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar suscripción</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Estás seguro de que deseas cancelar esta suscripción?
            <span v-if="subscriptionToCancel" class="block mt-2 font-medium">
              Usuario: {{ subscriptionToCancel.user?.email || 'N/A' }}
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div class="py-4">
          <label class="text-sm font-medium">Razón de cancelación (opcional)</label>
          <Textarea
            v-model="cancelReason"
            placeholder="Ingresa el motivo de la cancelación..."
            class="mt-2"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel @click="closeCancelDialog" :disabled="cancelling">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            @click="handleCancel"
            :disabled="cancelling"
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {{ cancelling ? 'Cancelando...' : 'Confirmar cancelación' }}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

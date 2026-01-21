<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Payment, PaymentStatus } from '~/modules/payments/types'
import type { ColumnDef } from '~/components/shared/DataTable/types'
import { usePayments } from '~/modules/payments/composables/usePayments'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  payments,
  loading,
  error,
  total,
  page,
  limit,
  fetchPayments,
  getStats,
  clearError,
} = usePayments()

// Estado local
const statusFilter = ref<string>('all')
const stats = ref({
  total: 0,
  completed: 0,
  failed: 0,
  pending: 0,
  refunded: 0,
  totalRevenue: 0,
  thisMonthRevenue: 0,
})

// Definir columnas de la tabla
const columns: ColumnDef<Payment>[] = [
  {
    key: 'invoiceNumber',
    label: 'Factura',
    sortable: true,
  },
  {
    key: 'user',
    label: 'Usuario',
    sortable: false,
  },
  {
    key: 'amount',
    label: 'Monto',
    sortable: true,
  },
  {
    key: 'status',
    label: 'Estado',
    sortable: true,
  },
  {
    key: 'provider',
    label: 'Proveedor',
    sortable: true,
  },
  {
    key: 'paidAt',
    label: 'Fecha de pago',
    sortable: true,
  },
  {
    key: 'createdAt',
    label: 'Creado',
    sortable: true,
  },
]

// Filtrar pagos
const filteredPayments = computed(() => {
  let filtered = [...payments.value]

  if (statusFilter.value !== 'all') {
    filtered = filtered.filter((p) => p.status === statusFilter.value)
  }

  return filtered
})

// Cargar datos al montar
onMounted(async () => {
  await Promise.all([loadPayments(), loadStats()])
})

// Cargar pagos
const loadPayments = async () => {
  try {
    await fetchPayments({
      page: page.value,
      limit: limit.value,
      status: statusFilter.value !== 'all' ? statusFilter.value as PaymentStatus : undefined,
    })
  } catch (e) {
    console.error('Error loading payments:', e)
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
  await loadPayments()
}

// Manejar cambio de filtro
const handleFilterChange = async () => {
  page.value = 1
  await loadPayments()
}

// Obtener variante de badge según estado
const getStatusBadgeVariant = (status: PaymentStatus) => {
  switch (status) {
    case 'completed':
      return 'default'
    case 'pending':
      return 'secondary'
    case 'failed':
      return 'destructive'
    case 'refunded':
      return 'outline'
    case 'cancelled':
      return 'outline'
    default:
      return 'outline'
  }
}

// Obtener texto del estado
const getStatusText = (status: PaymentStatus) => {
  switch (status) {
    case 'completed':
      return 'Completado'
    case 'pending':
      return 'Pendiente'
    case 'failed':
      return 'Fallido'
    case 'refunded':
      return 'Reembolsado'
    case 'cancelled':
      return 'Cancelado'
    default:
      return status
  }
}

// Obtener texto del proveedor
const getProviderText = (provider: string) => {
  switch (provider) {
    case 'stripe':
      return 'Stripe'
    case 'paypal':
      return 'PayPal'
    case 'manual':
      return 'Manual'
    default:
      return provider
  }
}

// Formatear fecha
const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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
        <h1 class="text-3xl font-bold tracking-tight">Pagos</h1>
        <p class="text-muted-foreground mt-1">
          Historial de pagos del sistema
        </p>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Pagos</CardTitle>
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
          <CardTitle class="text-sm font-medium">Completados</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ stats.completed }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Ingresos Totales</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" x2="12" y1="2" y2="22"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-cyan-600">${{ stats.totalRevenue.toFixed(2) }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Este Mes</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
            <line x1="16" x2="16" y1="2" y2="6"/>
            <line x1="8" x2="8" y1="2" y2="6"/>
            <line x1="3" x2="21" y1="10" y2="10"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-amber-600">${{ stats.thisMonthRevenue.toFixed(2) }}</div>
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
              <SelectItem value="completed">Completados</SelectItem>
              <SelectItem value="pending">Pendientes</SelectItem>
              <SelectItem value="failed">Fallidos</SelectItem>
              <SelectItem value="refunded">Reembolsados</SelectItem>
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

    <!-- Tabla de pagos -->
    <DataTable
      :data="filteredPayments"
      :columns="columns"
      :loading="loading"
      :pagination="{
        page,
        pageSize: limit,
        total,
      }"
      empty-message="No se encontraron pagos"
      row-key="id"
      @page-change="handlePageChange"
    >
      <!-- Columna de factura -->
      <template #cell-invoiceNumber="{ row }">
        <span class="font-mono text-sm">{{ row.invoiceNumber || '-' }}</span>
      </template>

      <!-- Columna de usuario -->
      <template #cell-user="{ row }">
        <div v-if="row.user">
          <p class="font-medium">{{ row.user.firstName }} {{ row.user.lastName }}</p>
          <p class="text-sm text-muted-foreground">{{ row.user.email }}</p>
        </div>
        <span v-else class="text-muted-foreground">Usuario no disponible</span>
      </template>

      <!-- Columna de monto -->
      <template #cell-amount="{ row }">
        <span class="font-semibold">{{ formatPrice(row.amount, row.currency) }}</span>
      </template>

      <!-- Columna de estado -->
      <template #cell-status="{ row }">
        <Badge :variant="getStatusBadgeVariant(row.status)">
          {{ getStatusText(row.status) }}
        </Badge>
      </template>

      <!-- Columna de proveedor -->
      <template #cell-provider="{ row }">
        <Badge variant="outline">
          {{ getProviderText(row.provider) }}
        </Badge>
      </template>

      <!-- Columna de fecha de pago -->
      <template #cell-paidAt="{ row }">
        {{ formatDate(row.paidAt) }}
      </template>

      <!-- Columna de creado -->
      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>
    </DataTable>
  </div>
</template>

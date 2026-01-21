<script setup lang="ts">
import { useEvents } from '~/modules/events/composables/useEvents'
import type { Event, EventsFilters, EventType } from '~/modules/events/types'
import { EVENT_TYPE_LABELS, EVENT_TYPE_COLORS } from '~/modules/events/types'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ActivityIcon,
  CalendarIcon,
  UsersIcon,
  TrendingUpIcon,
  RefreshCwIcon,
  Loader2Icon,
  EyeIcon,
  Trash2Icon,
  BarChart3Icon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  events,
  stats,
  timeline,
  eventTypes,
  pagination,
  loading,
  error,
  clearError,
  fetchEvents,
  fetchStats,
  fetchTimeline,
  fetchEventTypes,
  fetchEvent,
  deleteEvent,
} = useEvents()

// Filtros
const filters = ref<EventsFilters>({
  page: 1,
  limit: 50,
})

// Modal de detalle
const showDetailModal = ref(false)
const selectedEvent = ref<Event | null>(null)

// Modal de confirmación de eliminación
const showDeleteModal = ref(false)
const eventToDelete = ref<Event | null>(null)

// Cargar datos iniciales
onMounted(async () => {
  await Promise.all([
    fetchEvents(filters.value),
    fetchStats(7),
    fetchTimeline(7),
    fetchEventTypes(),
  ])
})

// Aplicar filtros
const applyFilters = async () => {
  filters.value.page = 1
  await fetchEvents(filters.value)
}

// Limpiar filtros
const clearFilters = async () => {
  filters.value = { page: 1, limit: 50 }
  await fetchEvents(filters.value)
}

// Cambiar tipo de evento
const changeEventType = async (value: any) => {
  if (value === 'all') {
    filters.value.eventType = undefined
  } else if (typeof value === 'string') {
    filters.value.eventType = value as EventType
  }
  await applyFilters()
}

// Paginación
const changePage = async (page: number) => {
  filters.value.page = page
  await fetchEvents(filters.value)
}

// Ver detalle
const viewDetail = async (event: Event) => {
  selectedEvent.value = event
  showDetailModal.value = true
}

// Abrir modal de eliminar
const openDeleteModal = (event: Event) => {
  eventToDelete.value = event
  showDeleteModal.value = true
}

// Confirmar eliminación
const confirmDelete = async () => {
  if (!eventToDelete.value) return

  const success = await deleteEvent(eventToDelete.value.id)
  if (success) {
    showDeleteModal.value = false
    await fetchStats(7)
  }
}

// Formatear fecha
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Formatear fecha corta
const formatShortDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  })
}

// Obtener label del tipo de evento
const getEventTypeLabel = (type: EventType) => {
  return EVENT_TYPE_LABELS[type] || type
}

// Obtener color del badge según tipo
const getEventTypeBadgeClass = (type: EventType) => {
  if (type.startsWith('onboarding')) return EVENT_TYPE_COLORS.onboarding
  if (type.startsWith('generation')) return EVENT_TYPE_COLORS.generation
  if (type.startsWith('streak')) return EVENT_TYPE_COLORS.streak
  if (type.startsWith('subscription')) return EVENT_TYPE_COLORS.subscription
  if (type.startsWith('trial')) return EVENT_TYPE_COLORS.trial
  if (type.startsWith('user')) return EVENT_TYPE_COLORS.user
  if (type.startsWith('profile')) return EVENT_TYPE_COLORS.profile
  return 'bg-gray-100 text-gray-800'
}

// Obtener máximo del timeline para el gráfico
const timelineMax = computed(() => {
  if (!timeline.value.length) return 1
  return Math.max(...timeline.value.map(t => t.count), 1)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Actividad</h1>
        <p class="text-muted-foreground">
          Monitorea los eventos y actividad de los usuarios
        </p>
      </div>
    </div>

    <!-- Error Alert -->
    <div
      v-if="error"
      class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg flex items-center justify-between"
    >
      <span>{{ error }}</span>
      <button @click="clearError" class="text-destructive hover:underline">
        Cerrar
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Eventos</CardTitle>
          <ActivityIcon class="h-4 w-4 text-indigo-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.totalEvents || 0 }}</div>
          <p class="text-xs text-muted-foreground">Histórico completo</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Eventos Hoy</CardTitle>
          <CalendarIcon class="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.eventsToday || 0 }}</div>
          <p class="text-xs text-muted-foreground">
            Últimos {{ stats?.periodDays || 7 }} días: {{ stats?.eventsPeriod || 0 }}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Usuarios Activos</CardTitle>
          <UsersIcon class="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.uniqueActiveUsers || 0 }}</div>
          <p class="text-xs text-muted-foreground">En los últimos {{ stats?.periodDays || 7 }} días</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Generaciones</CardTitle>
          <TrendingUpIcon class="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.byCategory?.generations || 0 }}</div>
          <p class="text-xs text-muted-foreground">Eventos de generación</p>
        </CardContent>
      </Card>
    </div>

    <!-- Tabs -->
    <Tabs default-value="events" class="space-y-4">
      <TabsList>
        <TabsTrigger value="events">Todos los Eventos</TabsTrigger>
        <TabsTrigger value="timeline">Timeline</TabsTrigger>
        <TabsTrigger value="categories">Por Categoría</TabsTrigger>
      </TabsList>

      <!-- Tab: Events List -->
      <TabsContent value="events" class="space-y-4">
        <!-- Filters -->
        <Card>
          <CardContent class="pt-6">
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <Label>Tipo de Evento</Label>
                <Select :model-value="filters.eventType || 'all'" @update:model-value="changeEventType">
                  <SelectTrigger class="w-[220px]">
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    <SelectItem v-for="type in eventTypes" :key="type.value" :value="type.value">
                      {{ type.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="outline" @click="clearFilters">
                <RefreshCwIcon class="h-4 w-4 mr-2" />
                Limpiar
              </Button>
            </div>
          </CardContent>
        </Card>

        <!-- Table -->
        <Card>
          <CardContent class="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Tipo de Evento</TableHead>
                  <TableHead>Metadata</TableHead>
                  <TableHead class="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-if="loading">
                  <TableCell colspan="5" class="text-center py-8">
                    <Loader2Icon class="h-6 w-6 animate-spin mx-auto" />
                    <p class="text-sm text-muted-foreground mt-2">Cargando...</p>
                  </TableCell>
                </TableRow>
                <TableRow v-else-if="events.length === 0">
                  <TableCell colspan="5" class="text-center py-8">
                    <p class="text-muted-foreground">No hay eventos registrados</p>
                  </TableCell>
                </TableRow>
                <TableRow v-else v-for="event in events" :key="event.id">
                  <TableCell class="whitespace-nowrap">
                    {{ formatDate(event.createdAt) }}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p class="font-medium">{{ event.userName }}</p>
                      <p class="text-sm text-muted-foreground">{{ event.userEmail }}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge :class="getEventTypeBadgeClass(event.eventType)">
                      {{ getEventTypeLabel(event.eventType) }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span v-if="event.metadata" class="text-sm text-muted-foreground">
                      {{ Object.keys(event.metadata).length }} campos
                    </span>
                    <span v-else class="text-sm text-muted-foreground">-</span>
                  </TableCell>
                  <TableCell class="text-right">
                    <div class="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" @click="viewDetail(event)">
                        <EyeIcon class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="openDeleteModal(event)">
                        <Trash2Icon class="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <!-- Pagination -->
            <div
              v-if="pagination.totalPages > 1"
              class="flex items-center justify-between mt-4"
            >
              <p class="text-sm text-muted-foreground">
                Mostrando {{ (pagination.page - 1) * pagination.limit + 1 }} -
                {{ Math.min(pagination.page * pagination.limit, pagination.total) }} de
                {{ pagination.total }}
              </p>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="pagination.page === 1"
                  @click="changePage(pagination.page - 1)"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="pagination.page >= pagination.totalPages"
                  @click="changePage(pagination.page + 1)"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tab: Timeline -->
      <TabsContent value="timeline">
        <Card>
          <CardHeader>
            <CardTitle>Timeline de Actividad</CardTitle>
            <CardDescription>Eventos por día en los últimos 7 días</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="entry in timeline"
                :key="entry.date"
                class="flex items-center gap-4"
              >
                <span class="w-20 text-sm text-muted-foreground">
                  {{ formatShortDate(entry.date) }}
                </span>
                <div class="flex-1 h-8 bg-muted rounded-lg overflow-hidden">
                  <div
                    class="h-full bg-indigo-500 rounded-lg transition-all"
                    :style="{ width: `${(entry.count / timelineMax) * 100}%` }"
                  />
                </div>
                <span class="w-12 text-sm font-medium text-right">
                  {{ entry.count }}
                </span>
              </div>
              <p v-if="timeline.length === 0" class="text-center text-muted-foreground py-8">
                No hay datos de timeline
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tab: Categories -->
      <TabsContent value="categories" class="space-y-4">
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium flex items-center gap-2">
                <BarChart3Icon class="h-4 w-4 text-blue-500" />
                Onboarding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stats?.byCategory?.onboarding || 0 }}</div>
              <p class="text-xs text-muted-foreground">eventos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium flex items-center gap-2">
                <BarChart3Icon class="h-4 w-4 text-green-500" />
                Generaciones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stats?.byCategory?.generations || 0 }}</div>
              <p class="text-xs text-muted-foreground">eventos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium flex items-center gap-2">
                <BarChart3Icon class="h-4 w-4 text-orange-500" />
                Rachas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stats?.byCategory?.streaks || 0 }}</div>
              <p class="text-xs text-muted-foreground">eventos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium flex items-center gap-2">
                <BarChart3Icon class="h-4 w-4 text-purple-500" />
                Suscripciones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stats?.byCategory?.subscriptions || 0 }}</div>
              <p class="text-xs text-muted-foreground">eventos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-2">
              <CardTitle class="text-sm font-medium flex items-center gap-2">
                <BarChart3Icon class="h-4 w-4 text-gray-500" />
                Usuarios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div class="text-2xl font-bold">{{ stats?.byCategory?.users || 0 }}</div>
              <p class="text-xs text-muted-foreground">eventos</p>
            </CardContent>
          </Card>
        </div>

        <!-- Events by Type -->
        <Card>
          <CardHeader>
            <CardTitle>Eventos por Tipo</CardTitle>
            <CardDescription>Distribución de eventos en los últimos {{ stats?.periodDays || 7 }} días</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div
                v-for="item in stats?.byEventType"
                :key="item.eventType"
                class="flex items-center justify-between p-3 rounded-lg border"
              >
                <Badge :class="getEventTypeBadgeClass(item.eventType as EventType)">
                  {{ getEventTypeLabel(item.eventType as EventType) }}
                </Badge>
                <span class="font-medium">{{ item.count }}</span>
              </div>
              <p v-if="!stats?.byEventType?.length" class="text-center text-muted-foreground py-4">
                No hay datos de eventos
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>

    <!-- Detail Modal -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Detalle del Evento</DialogTitle>
          <DialogDescription>
            Información completa del evento
          </DialogDescription>
        </DialogHeader>

        <div v-if="selectedEvent" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="text-muted-foreground">Fecha</Label>
              <p class="font-medium">{{ formatDate(selectedEvent.createdAt) }}</p>
            </div>
            <div>
              <Label class="text-muted-foreground">Tipo</Label>
              <Badge :class="getEventTypeBadgeClass(selectedEvent.eventType)" class="mt-1">
                {{ getEventTypeLabel(selectedEvent.eventType) }}
              </Badge>
            </div>
          </div>

          <div>
            <Label class="text-muted-foreground">Usuario</Label>
            <p class="font-medium">{{ selectedEvent.userName }}</p>
            <p class="text-sm text-muted-foreground">{{ selectedEvent.userEmail }}</p>
          </div>

          <div v-if="selectedEvent.metadata">
            <Label class="text-muted-foreground">Metadata</Label>
            <pre class="mt-2 p-3 bg-muted rounded-lg text-sm overflow-auto max-h-48">{{ JSON.stringify(selectedEvent.metadata, null, 2) }}</pre>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation Modal -->
    <Dialog v-model:open="showDeleteModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar Evento</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de eliminar este evento? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteModal = false">Cancelar</Button>
          <Button variant="destructive" @click="confirmDelete" :disabled="loading">
            <Loader2Icon v-if="loading" class="h-4 w-4 mr-2 animate-spin" />
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

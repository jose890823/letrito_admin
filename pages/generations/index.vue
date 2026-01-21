<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import type { Generation, GenerationStatus, GenerationsFilters } from '~/modules/generations/types'
import { useGenerations } from '~/modules/generations/composables/useGenerations'
import { useNiches } from '~/modules/niches/composables/useNiches'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Badge } from '~/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  generations,
  stats,
  pagination,
  loading,
  error,
  fetchGenerations,
  fetchStats,
  deleteGeneration,
  clearError,
} = useGenerations()

const { niches, fetchNiches } = useNiches()

// Filtros
const filters = ref<GenerationsFilters>({
  page: 1,
  limit: 20,
  status: undefined,
  nicheId: undefined,
  platform: undefined,
})

// Variables para los selectores (string values para shadcn Select)
const statusFilter = ref('all')
const platformFilter = ref('all')
const nicheFilter = ref('all')

// Handlers para cambios de filtro
const handleStatusChange = (value: any) => {
  filters.value.status = value === 'all' ? undefined : value
  filters.value.page = 1
}

const handlePlatformChange = (value: any) => {
  filters.value.platform = value === 'all' ? undefined : value
  filters.value.page = 1
}

const handleNicheChange = (value: any) => {
  filters.value.nicheId = value === 'all' ? undefined : value
  filters.value.page = 1
}

// Modal de detalle
const showDetailModal = ref(false)
const selectedGeneration = ref<Generation | null>(null)

// Modal de confirmación de eliminación
const showDeleteModal = ref(false)
const generationToDelete = ref<Generation | null>(null)

// Cargar datos iniciales
onMounted(async () => {
  await Promise.all([
    fetchGenerations(filters.value),
    fetchStats(),
    fetchNiches(),
  ])
})

// Recargar cuando cambian los filtros
watch(filters, async () => {
  await fetchGenerations(filters.value)
}, { deep: true })

// Estadísticas computadas
const statsCards = computed(() => [
  {
    title: 'Total',
    value: stats.value?.total || 0,
    icon: 'sparkles',
    color: 'text-emerald-500',
  },
  {
    title: 'Hoy',
    value: stats.value?.today || 0,
    icon: 'calendar',
    color: 'text-blue-500',
  },
  {
    title: 'Últimos 7 días',
    value: stats.value?.last7Days || 0,
    icon: 'trending-up',
    color: 'text-purple-500',
  },
  {
    title: 'Tasa de uso',
    value: stats.value?.usageRate || '0%',
    icon: 'check-circle',
    color: 'text-amber-500',
  },
])

// Helpers
const getStatusBadgeVariant = (status: GenerationStatus) => {
  switch (status) {
    case 'generated':
      return 'secondary'
    case 'viewed':
      return 'outline'
    case 'used':
      return 'default'
    default:
      return 'secondary'
  }
}

const getStatusText = (status: GenerationStatus) => {
  switch (status) {
    case 'generated':
      return 'Generado'
    case 'viewed':
      return 'Visto'
    case 'used':
      return 'Usado'
    default:
      return status
  }
}

const getPlatformText = (platform: string) => {
  switch (platform) {
    case 'tiktok':
      return 'TikTok'
    case 'reels':
      return 'Reels'
    case 'shorts':
      return 'Shorts'
    default:
      return platform
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const truncateText = (text: string, maxLength: number = 50) => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Acciones
const openDetail = (generation: Generation) => {
  selectedGeneration.value = generation
  showDetailModal.value = true
}

const confirmDelete = (generation: Generation) => {
  generationToDelete.value = generation
  showDeleteModal.value = true
}

const handleDelete = async () => {
  if (!generationToDelete.value) return

  const success = await deleteGeneration(generationToDelete.value.id)
  if (success) {
    showDeleteModal.value = false
    generationToDelete.value = null
    await fetchStats()
  }
}

const changePage = (page: number) => {
  filters.value.page = page
}

const clearFilters = () => {
  filters.value = {
    page: 1,
    limit: 20,
    status: undefined,
    nicheId: undefined,
    platform: undefined,
  }
  statusFilter.value = 'all'
  platformFilter.value = 'all'
  nicheFilter.value = 'all'
}

// Opciones de filtros
const statusOptions = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'generated', label: 'Generado' },
  { value: 'viewed', label: 'Visto' },
  { value: 'used', label: 'Usado' },
]

const platformOptions = [
  { value: 'all', label: 'Todas las plataformas' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'reels', label: 'Reels' },
  { value: 'shorts', label: 'Shorts' },
]
</script>

<template>
  <div class="container mx-auto py-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Generaciones</h1>
        <p class="text-muted-foreground text-sm mt-1">
          Contenido generado por IA para los usuarios
        </p>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg mb-6">
      <div class="flex items-center justify-between">
        <p>{{ error }}</p>
        <Button variant="ghost" size="sm" @click="clearError">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="grid gap-4 md:grid-cols-4 mb-6">
      <Card v-for="stat in statsCards" :key="stat.title">
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">{{ stat.title }}</CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            :class="stat.color"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <template v-if="stat.icon === 'sparkles'">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </template>
            <template v-else-if="stat.icon === 'calendar'">
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </template>
            <template v-else-if="stat.icon === 'trending-up'">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </template>
            <template v-else-if="stat.icon === 'check-circle'">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </template>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stat.value }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- Filtros -->
    <div class="bg-card rounded-lg border p-4 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- Filtro por estado -->
        <div>
          <Select v-model="statusFilter" @update:model-value="handleStatusChange">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Filtro por plataforma -->
        <div>
          <Select v-model="platformFilter" @update:model-value="handlePlatformChange">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por plataforma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in platformOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Filtro por nicho -->
        <div>
          <Select v-model="nicheFilter" @update:model-value="handleNicheChange">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por nicho" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los nichos</SelectItem>
              <SelectItem v-for="niche in niches" :key="niche.id" :value="niche.id">
                {{ niche.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Botón limpiar -->
        <div class="flex items-end">
          <Button variant="outline" @click="clearFilters" class="w-full md:w-auto">
            Limpiar filtros
          </Button>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="generations.length === 0" class="text-center py-8 text-muted-foreground">
          No se encontraron generaciones
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Usuario</TableHead>
              <TableHead>Nicho</TableHead>
              <TableHead>Hook</TableHead>
              <TableHead>Plataforma</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead class="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="generation in generations" :key="generation.id">
              <TableCell class="font-medium">
                {{ formatDate(generation.generatedDate) }}
              </TableCell>
              <TableCell>
                <div class="flex flex-col">
                  <span class="font-medium">{{ generation.userName }}</span>
                  <span class="text-xs text-muted-foreground">{{ generation.userEmail }}</span>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <div
                    class="w-3 h-3 rounded-full"
                    :style="{ backgroundColor: generation.nicheColor }"
                  ></div>
                  <span>{{ generation.nicheName }}</span>
                </div>
              </TableCell>
              <TableCell class="max-w-xs">
                <span class="text-sm" :title="generation.hook">
                  {{ truncateText(generation.hook, 40) }}
                </span>
              </TableCell>
              <TableCell>
                {{ getPlatformText(generation.platform) }}
              </TableCell>
              <TableCell>
                <Badge :variant="getStatusBadgeVariant(generation.status)">
                  {{ getStatusText(generation.status) }}
                </Badge>
              </TableCell>
              <TableCell class="text-right">
                <div class="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" @click="openDetail(generation)">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </Button>
                  <Button variant="ghost" size="sm" @click="confirmDelete(generation)">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- Paginación -->
        <div v-if="pagination.totalPages > 1" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="text-sm text-muted-foreground">
            Mostrando {{ (pagination.page - 1) * pagination.limit + 1 }} -
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} de {{ pagination.total }}
          </div>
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
              :disabled="pagination.page === pagination.totalPages"
              @click="changePage(pagination.page + 1)"
            >
              Siguiente
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Modal de detalle -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalle de Generación</DialogTitle>
          <DialogDescription>
            {{ selectedGeneration?.generatedDate }} - {{ selectedGeneration?.userName }}
          </DialogDescription>
        </DialogHeader>

        <div v-if="selectedGeneration" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-muted-foreground">Nicho</label>
              <div class="flex items-center gap-2 mt-1">
                <div
                  class="w-3 h-3 rounded-full"
                  :style="{ backgroundColor: selectedGeneration.nicheColor }"
                ></div>
                <span>{{ selectedGeneration.nicheName }}</span>
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-muted-foreground">Plataforma</label>
              <p class="mt-1">{{ getPlatformText(selectedGeneration.platform) }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-muted-foreground">Estado</label>
              <div class="mt-1">
                <Badge :variant="getStatusBadgeVariant(selectedGeneration.status)">
                  {{ getStatusText(selectedGeneration.status) }}
                </Badge>
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-muted-foreground">Usuario</label>
              <p class="mt-1">{{ selectedGeneration.userEmail }}</p>
            </div>
          </div>

          <div>
            <label class="text-sm font-medium text-muted-foreground">Hook</label>
            <p class="mt-1 p-3 bg-muted rounded-md">{{ selectedGeneration.hook }}</p>
          </div>

          <div>
            <label class="text-sm font-medium text-muted-foreground">Guión</label>
            <p class="mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap">{{ selectedGeneration.script }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-muted-foreground">Formato</label>
              <p class="mt-1 p-3 bg-muted rounded-md">{{ selectedGeneration.format }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-muted-foreground">CTA</label>
              <p class="mt-1 p-3 bg-muted rounded-md">{{ selectedGeneration.cta }}</p>
            </div>
          </div>

          <div v-if="selectedGeneration.metadata">
            <label class="text-sm font-medium text-muted-foreground">Metadata</label>
            <pre class="mt-1 p-3 bg-muted rounded-md text-xs overflow-auto">{{ JSON.stringify(selectedGeneration.metadata, null, 2) }}</pre>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Modal de confirmación de eliminación -->
    <Dialog v-model:open="showDeleteModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmar eliminación</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar esta generación? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        <div v-if="generationToDelete" class="py-4">
          <p class="text-sm">
            <strong>Fecha:</strong> {{ formatDate(generationToDelete.generatedDate) }}
          </p>
          <p class="text-sm">
            <strong>Usuario:</strong> {{ generationToDelete.userName }}
          </p>
          <p class="text-sm">
            <strong>Hook:</strong> {{ truncateText(generationToDelete.hook, 60) }}
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDeleteModal = false">
            Cancelar
          </Button>
          <Button variant="destructive" @click="handleDelete" :disabled="loading">
            {{ loading ? 'Eliminando...' : 'Eliminar' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

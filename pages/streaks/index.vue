<script setup lang="ts">
import { useStreaks } from '~/modules/streaks/composables/useStreaks'
import type { Streak, StreakDetail, StreaksFilters } from '~/modules/streaks/types'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  UsersIcon,
  FlameIcon,
  TrendingUpIcon,
  CalendarCheckIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  RefreshCwIcon,
  Loader2Icon,
  EyeIcon,
  EditIcon,
  Trash2Icon,
  AwardIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  streaks,
  stats,
  leaderboard,
  pagination,
  loading,
  error,
  clearError,
  fetchStreaks,
  fetchStats,
  fetchLeaderboard,
  fetchStreak,
  resetStreak,
  adjustStreak,
  deleteStreak,
} = useStreaks()

// Filtros
const filters = ref<StreaksFilters>({
  page: 1,
  limit: 20,
  sortBy: 'currentStreak',
  sortOrder: 'DESC',
})

// Modal de detalle
const showDetailModal = ref(false)
const selectedStreak = ref<StreakDetail | null>(null)
const detailLoading = ref(false)

// Modal de ajuste
const showAdjustModal = ref(false)
const adjustData = ref({ currentStreak: 0, longestStreak: 0 })

// Modal de confirmación
const showDeleteModal = ref(false)
const showResetModal = ref(false)
const streakToAction = ref<Streak | null>(null)

// Cargar datos iniciales
onMounted(async () => {
  await Promise.all([
    fetchStreaks(filters.value),
    fetchStats(),
    fetchLeaderboard(10),
  ])
})

// Aplicar filtros
const applyFilters = async () => {
  filters.value.page = 1
  await fetchStreaks(filters.value)
}

// Cambiar ordenamiento
const changeSortBy = async (value: any) => {
  if (typeof value === 'string') {
    filters.value.sortBy = value as StreaksFilters['sortBy']
    await applyFilters()
  }
}

// Cambiar orden
const toggleSortOrder = async () => {
  filters.value.sortOrder = filters.value.sortOrder === 'ASC' ? 'DESC' : 'ASC'
  await applyFilters()
}

// Paginación
const changePage = async (page: number) => {
  filters.value.page = page
  await fetchStreaks(filters.value)
}

// Ver detalle
const viewDetail = async (streak: Streak) => {
  detailLoading.value = true
  showDetailModal.value = true
  const detail = await fetchStreak(streak.id)
  selectedStreak.value = detail
  detailLoading.value = false
}

// Abrir modal de ajuste
const openAdjustModal = (streak: Streak) => {
  streakToAction.value = streak
  adjustData.value = {
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
  }
  showAdjustModal.value = true
}

// Confirmar ajuste
const confirmAdjust = async () => {
  if (!streakToAction.value) return

  const success = await adjustStreak(streakToAction.value.id, adjustData.value)
  if (success) {
    showAdjustModal.value = false
    await fetchStreaks(filters.value)
  }
}

// Abrir modal de reset
const openResetModal = (streak: Streak) => {
  streakToAction.value = streak
  showResetModal.value = true
}

// Confirmar reset
const confirmReset = async () => {
  if (!streakToAction.value) return

  const success = await resetStreak(streakToAction.value.id)
  if (success) {
    showResetModal.value = false
    await fetchStreaks(filters.value)
    await fetchStats()
  }
}

// Abrir modal de eliminar
const openDeleteModal = (streak: Streak) => {
  streakToAction.value = streak
  showDeleteModal.value = true
}

// Confirmar eliminación
const confirmDelete = async () => {
  if (!streakToAction.value) return

  const success = await deleteStreak(streakToAction.value.id)
  if (success) {
    showDeleteModal.value = false
    await fetchStats()
  }
}

// Formatear fecha
const formatDate = (date: string | null) => {
  if (!date) return 'Nunca'
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Obtener badge de racha
const getStreakBadge = (streak: number) => {
  if (streak === 0) return { variant: 'outline' as const, label: 'Sin racha' }
  if (streak < 7) return { variant: 'secondary' as const, label: `${streak} días` }
  if (streak < 30) return { variant: 'default' as const, label: `${streak} días` }
  return { variant: 'default' as const, label: `${streak} días`, class: 'bg-orange-500' }
}

// Obtener color para el indicador de distribución (borde izquierdo)
const getDistributionBorderColor = (label: string) => {
  const colors: Record<string, string> = {
    '0 días': 'border-l-gray-400',
    '1-3 días': 'border-l-blue-500',
    '4-7 días': 'border-l-green-500',
    '8-14 días': 'border-l-yellow-500',
    '15-30 días': 'border-l-orange-500',
    '31+ días': 'border-l-red-500',
  }
  return colors[label] || 'border-l-gray-400'
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Rachas</h1>
        <p class="text-muted-foreground">
          Gestiona las rachas de actividad de los usuarios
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
          <CardTitle class="text-sm font-medium">Total Usuarios</CardTitle>
          <UsersIcon class="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.totalUsers || 0 }}</div>
          <p class="text-xs text-muted-foreground">Con registro de racha</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Activos Hoy</CardTitle>
          <FlameIcon class="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.activeToday || 0 }}</div>
          <p class="text-xs text-muted-foreground">
            Ayer: {{ stats?.activeYesterday || 0 }}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Racha Promedio</CardTitle>
          <TrendingUpIcon class="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.averageCurrentStreak || '0' }}</div>
          <p class="text-xs text-muted-foreground">
            Máxima: {{ stats?.maxCurrentStreak || 0 }} días
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Días Activos</CardTitle>
          <CalendarCheckIcon class="h-4 w-4 text-violet-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.totalActivityDays || 0 }}</div>
          <p class="text-xs text-muted-foreground">Actividad acumulada</p>
        </CardContent>
      </Card>
    </div>

    <!-- Tabs -->
    <Tabs default-value="streaks" class="space-y-4">
      <TabsList>
        <TabsTrigger value="streaks">Todas las Rachas</TabsTrigger>
        <TabsTrigger value="leaderboard">Ranking</TabsTrigger>
        <TabsTrigger value="achievements">Logros</TabsTrigger>
      </TabsList>

      <!-- Tab: Streaks List -->
      <TabsContent value="streaks" class="space-y-4">
        <!-- Filters -->
        <Card>
          <CardContent class="pt-6">
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <Label>Ordenar por</Label>
                <Select :model-value="filters.sortBy" @update:model-value="changeSortBy">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="currentStreak">Racha actual</SelectItem>
                    <SelectItem value="longestStreak">Racha más larga</SelectItem>
                    <SelectItem value="totalDaysActive">Días totales</SelectItem>
                    <SelectItem value="lastActiveDate">Última actividad</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="outline" @click="toggleSortOrder">
                <ArrowDownIcon v-if="filters.sortOrder === 'DESC'" class="h-4 w-4 mr-2" />
                <ArrowUpIcon v-else class="h-4 w-4 mr-2" />
                {{ filters.sortOrder === 'DESC' ? 'Mayor a menor' : 'Menor a mayor' }}
              </Button>

              <Button variant="outline" @click="applyFilters">
                <RefreshCwIcon class="h-4 w-4 mr-2" />
                Actualizar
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
                  <TableHead>Usuario</TableHead>
                  <TableHead class="text-center">Racha Actual</TableHead>
                  <TableHead class="text-center">Racha Máxima</TableHead>
                  <TableHead class="text-center">Días Totales</TableHead>
                  <TableHead>Última Actividad</TableHead>
                  <TableHead class="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-if="loading">
                  <TableCell colspan="6" class="text-center py-8">
                    <Loader2Icon class="h-6 w-6 animate-spin mx-auto" />
                    <p class="text-sm text-muted-foreground mt-2">Cargando...</p>
                  </TableCell>
                </TableRow>
                <TableRow v-else-if="streaks.length === 0">
                  <TableCell colspan="6" class="text-center py-8">
                    <p class="text-muted-foreground">No hay rachas registradas</p>
                  </TableCell>
                </TableRow>
                <TableRow v-else v-for="streak in streaks" :key="streak.id">
                  <TableCell>
                    <div>
                      <p class="font-medium">{{ streak.userName }}</p>
                      <p class="text-sm text-muted-foreground">{{ streak.userEmail }}</p>
                    </div>
                  </TableCell>
                  <TableCell class="text-center">
                    <Badge :variant="getStreakBadge(streak.currentStreak).variant" :class="getStreakBadge(streak.currentStreak).class">
                      <FlameIcon class="h-3 w-3 mr-1" />
                      {{ streak.currentStreak }}
                    </Badge>
                  </TableCell>
                  <TableCell class="text-center">
                    <span class="font-medium">{{ streak.longestStreak }}</span>
                  </TableCell>
                  <TableCell class="text-center">
                    <span>{{ streak.totalDaysActive }}</span>
                  </TableCell>
                  <TableCell>
                    {{ formatDate(streak.lastActiveDate) }}
                  </TableCell>
                  <TableCell class="text-right">
                    <div class="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" @click="viewDetail(streak)">
                        <EyeIcon class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="openAdjustModal(streak)">
                        <EditIcon class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="openResetModal(streak)">
                        <RefreshCwIcon class="h-4 w-4 text-yellow-500" />
                      </Button>
                      <Button variant="ghost" size="icon" @click="openDeleteModal(streak)">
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

      <!-- Tab: Leaderboard -->
      <TabsContent value="leaderboard">
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Rachas</CardTitle>
            <CardDescription>Los usuarios con las rachas más altas actualmente</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="entry in leaderboard"
                :key="entry.id"
                class="flex items-center justify-between p-4 rounded-lg border"
                :class="{
                  'bg-yellow-50 border-yellow-200': entry.rank === 1,
                  'bg-gray-50 border-gray-200': entry.rank === 2,
                  'bg-orange-50 border-orange-200': entry.rank === 3,
                }"
              >
                <div class="flex items-center gap-4">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                    :class="{
                      'bg-yellow-500 text-white': entry.rank === 1,
                      'bg-gray-400 text-white': entry.rank === 2,
                      'bg-orange-400 text-white': entry.rank === 3,
                      'bg-muted': entry.rank > 3,
                    }"
                  >
                    {{ entry.rank }}
                  </div>
                  <div>
                    <p class="font-medium">{{ entry.userName }}</p>
                    <p class="text-sm text-muted-foreground">{{ entry.userEmail }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <div class="flex items-center gap-1 text-lg font-bold text-orange-500">
                    <FlameIcon class="h-5 w-5" />
                    {{ entry.currentStreak }}
                  </div>
                  <p class="text-xs text-muted-foreground">
                    Máx: {{ entry.longestStreak }} | Total: {{ entry.totalDaysActive }}
                  </p>
                </div>
              </div>
              <p v-if="leaderboard.length === 0" class="text-center text-muted-foreground py-8">
                No hay datos de leaderboard
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Tab: Achievements -->
      <TabsContent value="achievements" class="space-y-4">
        <div class="grid gap-4 md:grid-cols-2">
          <!-- Achievement Distribution -->
          <Card>
            <CardHeader>
              <CardTitle>Distribución de Logros</CardTitle>
              <CardDescription>Usuarios que han desbloqueado cada logro</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="space-y-3">
                <div
                  v-for="achievement in stats?.achievementDistribution"
                  :key="achievement.key"
                  class="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div class="flex items-center gap-3">
                    <AwardIcon class="h-5 w-5 text-yellow-500" />
                    <div>
                      <p class="font-medium">{{ achievement.name }}</p>
                      <p class="text-xs text-muted-foreground">{{ achievement.days }} días consecutivos</p>
                    </div>
                  </div>
                  <Badge variant="secondary">{{ achievement.usersUnlocked }}</Badge>
                </div>
                <p v-if="!stats?.achievementDistribution?.length" class="text-center text-muted-foreground py-4">
                  No hay datos de logros
                </p>
              </div>
            </CardContent>
          </Card>

          <!-- Streak Distribution -->
          <Card>
            <CardHeader>
              <CardTitle>Distribución de Rachas</CardTitle>
              <CardDescription>Usuarios por rango de racha actual</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="space-y-3">
                <div
                  v-for="dist in stats?.streakDistribution"
                  :key="dist.label"
                  class="flex items-center justify-between p-3 rounded-lg border border-l-4"
                  :class="getDistributionBorderColor(dist.label)"
                >
                  <span class="font-medium">{{ dist.label }}</span>
                  <Badge variant="secondary">{{ dist.count }} usuarios</Badge>
                </div>
                <p v-if="!stats?.streakDistribution?.length" class="text-center text-muted-foreground py-4">
                  No hay datos de distribución
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>

    <!-- Detail Modal -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Detalle de Racha</DialogTitle>
          <DialogDescription>
            Información completa de la racha del usuario
          </DialogDescription>
        </DialogHeader>

        <div v-if="detailLoading" class="flex justify-center py-8">
          <Loader2Icon class="h-8 w-8 animate-spin" />
        </div>

        <div v-else-if="selectedStreak" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="text-muted-foreground">Usuario</Label>
              <p class="font-medium">{{ selectedStreak.userName }}</p>
              <p class="text-sm text-muted-foreground">{{ selectedStreak.userEmail }}</p>
            </div>
            <div class="text-right">
              <Label class="text-muted-foreground">Racha Actual</Label>
              <p class="text-3xl font-bold text-orange-500 flex items-center justify-end gap-1">
                <FlameIcon class="h-6 w-6" />
                {{ selectedStreak.currentStreak }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4 text-center">
            <div class="p-3 rounded-lg bg-muted">
              <p class="text-2xl font-bold">{{ selectedStreak.longestStreak }}</p>
              <p class="text-xs text-muted-foreground">Racha Máxima</p>
            </div>
            <div class="p-3 rounded-lg bg-muted">
              <p class="text-2xl font-bold">{{ selectedStreak.totalDaysActive }}</p>
              <p class="text-xs text-muted-foreground">Días Totales</p>
            </div>
            <div class="p-3 rounded-lg bg-muted">
              <p class="text-2xl font-bold">{{ selectedStreak.achievements.length }}</p>
              <p class="text-xs text-muted-foreground">Logros</p>
            </div>
          </div>

          <div class="space-y-2">
            <Label class="text-muted-foreground">Última Actividad</Label>
            <p>{{ formatDate(selectedStreak.lastActiveDate) }}</p>
          </div>

          <div v-if="selectedStreak.nextAchievement" class="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
            <p class="text-sm font-medium text-yellow-800">Próximo logro</p>
            <p class="text-yellow-700">
              {{ selectedStreak.nextAchievement.name }} - Faltan {{ selectedStreak.nextAchievement.daysRemaining }} días
            </p>
          </div>

          <div v-if="selectedStreak.achievements.length > 0" class="space-y-2">
            <Label class="text-muted-foreground">Logros Desbloqueados</Label>
            <div class="flex flex-wrap gap-2">
              <Badge v-for="achievement in selectedStreak.achievements" :key="achievement" variant="secondary">
                <AwardIcon class="h-3 w-3 mr-1" />
                {{ achievement }}
              </Badge>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Adjust Modal -->
    <Dialog v-model:open="showAdjustModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar Racha</DialogTitle>
          <DialogDescription>
            Modifica manualmente los valores de racha para {{ streakToAction?.userName }}
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4">
          <div class="space-y-2">
            <Label for="currentStreak">Racha Actual</Label>
            <Input
              id="currentStreak"
              type="number"
              v-model.number="adjustData.currentStreak"
              min="0"
            />
          </div>
          <div class="space-y-2">
            <Label for="longestStreak">Racha Más Larga</Label>
            <Input
              id="longestStreak"
              type="number"
              v-model.number="adjustData.longestStreak"
              min="0"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showAdjustModal = false">Cancelar</Button>
          <Button @click="confirmAdjust" :disabled="loading">
            <Loader2Icon v-if="loading" class="h-4 w-4 mr-2 animate-spin" />
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Reset Confirmation Modal -->
    <Dialog v-model:open="showResetModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resetear Racha</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de resetear la racha de {{ streakToAction?.userName }}?
            Esta acción pondrá la racha actual en 0.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showResetModal = false">Cancelar</Button>
          <Button variant="destructive" @click="confirmReset" :disabled="loading">
            <Loader2Icon v-if="loading" class="h-4 w-4 mr-2 animate-spin" />
            Resetear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation Modal -->
    <Dialog v-model:open="showDeleteModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar Registro de Racha</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de eliminar el registro de racha de {{ streakToAction?.userName }}?
            Esta acción no se puede deshacer.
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

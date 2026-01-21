<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAnalytics } from '~/modules/analytics/composables/useAnalytics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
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
  BarChart3Icon,
  UsersIcon,
  ClockIcon,
  StarIcon,
  TrendingUpIcon,
  Loader2Icon,
  CalendarIcon,
  EyeIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const {
  globalStats,
  loading,
  error,
  fetchGlobalStats,
  clearError,
} = useAnalytics()

// Estado local
const selectedDays = ref('30')

// Cargar datos al montar
onMounted(async () => {
  await loadStats()
})

// Cargar estadísticas
const loadStats = async () => {
  try {
    await fetchGlobalStats(Number(selectedDays.value))
  } catch (e) {
    console.error('Error loading analytics:', e)
  }
}

// Cambiar periodo
const handlePeriodChange = async (value: unknown) => {
  if (typeof value === 'string') {
    selectedDays.value = value
    await loadStats()
  }
}

// Ir al detalle de un niño
const goToChildAnalytics = (childId: string) => {
  router.push(`/analytics/${childId}`)
}

// Formatear fecha
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  })
}

// Obtener máximo para el gráfico
const usageMax = computed(() => {
  if (!globalStats.value?.usageByDay?.length) return 1
  return Math.max(...globalStats.value.usageByDay.map(d => d.activeUsers), 1)
})

// Formatear minutos a horas y minutos
const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3Icon class="h-8 w-8 text-emerald-500" />
          Analíticas de Uso
        </h1>
        <p class="text-muted-foreground mt-1">
          Estadísticas globales de uso de Letrito
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Select :model-value="selectedDays" @update:model-value="handlePeriodChange">
          <SelectTrigger class="w-[180px]">
            <SelectValue placeholder="Seleccionar periodo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 días</SelectItem>
            <SelectItem value="30">Últimos 30 días</SelectItem>
            <SelectItem value="90">Últimos 90 días</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <Loader2Icon class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
      <div class="flex items-center justify-between">
        <p>{{ error }}</p>
        <Button variant="ghost" size="sm" @click="clearError">
          Cerrar
        </Button>
      </div>
    </div>

    <template v-else-if="globalStats">
      <!-- Stats Cards - Row 1 -->
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Activos Hoy</CardTitle>
            <UsersIcon class="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.activeToday ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              niños usando la app
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Activos Esta Semana</CardTitle>
            <CalendarIcon class="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.activeWeek ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              últimos 7 días
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Tiempo Promedio</CardTitle>
            <ClockIcon class="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.avgSessionMinutes ?? 0 }} min</div>
            <p class="text-xs text-muted-foreground">
              por sesión
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Estrellas Totales</CardTitle>
            <StarIcon class="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.totalStars ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              ganadas en el periodo
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Stats Cards - Row 2 -->
      <div class="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Activos Este Mes</CardTitle>
            <TrendingUpIcon class="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.activeMonth ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              niños activos últimos 30 días
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Niveles Completados</CardTitle>
            <TrendingUpIcon class="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ globalStats.totalLevelsCompleted ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              en el periodo seleccionado
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Charts and Lists -->
      <div class="grid gap-4 lg:grid-cols-2">
        <!-- Usage Timeline -->
        <Card>
          <CardHeader>
            <CardTitle>Uso Diario</CardTitle>
            <CardDescription>Usuarios activos por día</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div
                v-for="day in (globalStats.usageByDay ?? []).slice(-14)"
                :key="day.date"
                class="flex items-center gap-3"
              >
                <span class="w-16 text-xs text-muted-foreground">
                  {{ formatDate(day.date) }}
                </span>
                <div class="flex-1 h-6 bg-muted rounded overflow-hidden">
                  <div
                    class="h-full bg-emerald-500 rounded transition-all"
                    :style="{ width: `${(day.activeUsers / usageMax) * 100}%` }"
                  />
                </div>
                <span class="w-10 text-xs font-medium text-right">
                  {{ day.activeUsers }}
                </span>
              </div>
              <p v-if="!globalStats.usageByDay?.length" class="text-sm text-muted-foreground text-center py-4">
                Sin datos de uso
              </p>
            </div>
          </CardContent>
        </Card>

        <!-- Top Children -->
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Niños Más Activos</CardTitle>
            <CardDescription>Por estrellas ganadas</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="(child, index) in (globalStats.topChildren ?? [])"
                :key="child.id"
                class="flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    :class="{
                      'bg-yellow-100 text-yellow-700': index === 0,
                      'bg-gray-100 text-gray-700': index === 1,
                      'bg-amber-100 text-amber-700': index === 2,
                      'bg-muted text-muted-foreground': index > 2,
                    }"
                  >
                    {{ index + 1 }}
                  </div>
                  <div>
                    <p class="text-sm font-medium">{{ child.name }}</p>
                    <p class="text-xs text-muted-foreground">{{ child.parentName }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-4">
                  <div class="text-right">
                    <div class="flex items-center gap-1">
                      <StarIcon class="h-3 w-3 text-yellow-500 fill-yellow-500" />
                      <span class="text-sm font-medium">{{ child.totalStars }}</span>
                    </div>
                    <p class="text-xs text-muted-foreground">Nivel {{ child.currentLevel }}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    @click="goToChildAnalytics(child.id)"
                    title="Ver detalle"
                  >
                    <EyeIcon class="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p v-if="!globalStats.topChildren?.length" class="text-sm text-muted-foreground text-center py-4">
                Sin datos de niños activos
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </template>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <BarChart3Icon class="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p class="text-muted-foreground">No hay datos de analíticas disponibles</p>
    </div>
  </div>
</template>

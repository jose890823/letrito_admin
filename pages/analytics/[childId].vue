<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
  ArrowLeftIcon,
  ClockIcon,
  StarIcon,
  TrendingUpIcon,
  Loader2Icon,
  BookOpenIcon,
  TargetIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const route = useRoute()
const router = useRouter()
const {
  childAnalytics,
  dailyUsage,
  weeklyReports,
  loading,
  error,
  fetchChildAnalytics,
  clearError,
} = useAnalytics()

// Estado local
const selectedDays = ref('30')

// Cargar datos al montar
onMounted(async () => {
  await loadAnalytics()
})

// Cargar analíticas
const loadAnalytics = async () => {
  const childId = route.params.childId as string
  if (childId) {
    try {
      await fetchChildAnalytics(childId, Number(selectedDays.value))
    } catch (e) {
      console.error('Error loading child analytics:', e)
    }
  }
}

// Cambiar periodo
const handlePeriodChange = async (value: unknown) => {
  if (typeof value === 'string') {
    selectedDays.value = value
    await loadAnalytics()
  }
}

// Volver a la lista
const goBack = () => {
  router.push('/analytics')
}

// Ir al perfil del niño
const goToProfile = () => {
  const childId = route.params.childId as string
  router.push(`/children/${childId}`)
}

// Formatear fecha
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  })
}

// Formatear fecha completa
const formatFullDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

// Obtener máximo para el gráfico de uso diario
const usageMax = computed(() => {
  if (!dailyUsage.value?.length) return 1
  return Math.max(...dailyUsage.value.map(d => d.totalMinutes), 1)
})

// Formatear minutos
const formatMinutes = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

// Calcular porcentaje de precisión
const formatAccuracy = (accuracy: number) => {
  return `${Math.round(accuracy * 100)}%`
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeftIcon class="h-4 w-4 mr-2" />
          Volver
        </Button>
        <div>
          <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3Icon class="h-8 w-8 text-emerald-500" />
            Analíticas
          </h1>
          <p v-if="childAnalytics" class="text-muted-foreground mt-1">
            {{ childAnalytics.childName }} - {{ childAnalytics.parentName }}
          </p>
        </div>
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
        <Button variant="outline" @click="goToProfile">
          Ver Perfil
        </Button>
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

    <template v-else-if="childAnalytics">
      <!-- Summary Stats -->
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Total Sesiones</CardTitle>
            <CalendarIcon class="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ childAnalytics.summary?.totalSessions ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              en el periodo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Tiempo Total</CardTitle>
            <ClockIcon class="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ formatMinutes(childAnalytics.summary?.totalMinutes ?? 0) }}</div>
            <p class="text-xs text-muted-foreground">
              promedio {{ childAnalytics.summary?.avgSessionMinutes ?? 0 }} min/sesión
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Estrellas</CardTitle>
            <StarIcon class="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ childAnalytics.summary?.totalStars ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              ganadas en el periodo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Precisión</CardTitle>
            <TargetIcon class="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ formatAccuracy(childAnalytics.summary?.accuracy ?? 0) }}</div>
            <p class="text-xs text-muted-foreground">
              respuestas correctas
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Additional Stats -->
      <div class="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Niveles Completados</CardTitle>
            <TrendingUpIcon class="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ childAnalytics.summary?.levelsCompleted ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              en el periodo seleccionado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Letras Aprendidas</CardTitle>
            <BookOpenIcon class="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ childAnalytics.summary?.lettersLearned ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              letras del abecedario
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Daily Usage Chart -->
      <Card>
        <CardHeader>
          <CardTitle>Uso Diario</CardTitle>
          <CardDescription>Minutos de uso por día</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-3">
            <div
              v-for="day in dailyUsage.slice(-14)"
              :key="day.date"
              class="flex items-center gap-3"
            >
              <span class="w-16 text-xs text-muted-foreground">
                {{ formatDate(day.date) }}
              </span>
              <div class="flex-1 h-8 bg-muted rounded overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded transition-all flex items-center justify-end pr-2"
                  :style="{ width: `${Math.max((day.totalMinutes / usageMax) * 100, 5)}%` }"
                >
                  <span v-if="day.totalMinutes > 0" class="text-xs text-white font-medium">
                    {{ day.totalMinutes }}m
                  </span>
                </div>
              </div>
              <div class="w-24 flex items-center gap-2 text-xs">
                <span class="text-muted-foreground">{{ day.sessionCount }} sesión{{ day.sessionCount !== 1 ? 'es' : '' }}</span>
              </div>
            </div>
            <p v-if="!dailyUsage.length" class="text-sm text-muted-foreground text-center py-4">
              Sin datos de uso diario
            </p>
          </div>
        </CardContent>
      </Card>

      <!-- Weekly Reports -->
      <Card v-if="weeklyReports.length > 0">
        <CardHeader>
          <CardTitle>Reportes Semanales</CardTitle>
          <CardDescription>Resumen por semana</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div
              v-for="report in weeklyReports"
              :key="`${report.year}-${report.weekNumber}`"
              class="p-4 border rounded-lg"
            >
              <div class="flex items-center justify-between mb-3">
                <Badge variant="outline">
                  Semana {{ report.weekNumber }} - {{ report.year }}
                </Badge>
                <span class="text-sm text-muted-foreground">
                  {{ report.stats.activeDays }} días activo{{ report.stats.activeDays !== 1 ? 's' : '' }}
                </span>
              </div>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p class="text-muted-foreground">Tiempo total</p>
                  <p class="font-medium">{{ formatMinutes(report.stats.totalMinutes) }}</p>
                </div>
                <div>
                  <p class="text-muted-foreground">Sesiones</p>
                  <p class="font-medium">{{ report.stats.totalSessions }}</p>
                </div>
                <div>
                  <p class="text-muted-foreground">Estrellas</p>
                  <div class="flex items-center gap-1">
                    <StarIcon class="h-3 w-3 text-yellow-500 fill-yellow-500" />
                    <span class="font-medium">{{ report.stats.starsEarned }}</span>
                  </div>
                </div>
                <div>
                  <p class="text-muted-foreground">Precisión</p>
                  <p class="font-medium">{{ formatAccuracy(report.stats.averageAccuracy) }}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Daily Details Table -->
      <Card>
        <CardHeader>
          <CardTitle>Detalle por Día</CardTitle>
          <CardDescription>Estadísticas detalladas de cada sesión</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b">
                  <th class="text-left py-2 px-4">Fecha</th>
                  <th class="text-center py-2 px-4">Sesiones</th>
                  <th class="text-center py-2 px-4">Tiempo</th>
                  <th class="text-center py-2 px-4">Niveles</th>
                  <th class="text-center py-2 px-4">Estrellas</th>
                  <th class="text-center py-2 px-4">Correctas</th>
                  <th class="text-center py-2 px-4">Incorrectas</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="day in dailyUsage.slice(-14).reverse()"
                  :key="day.date"
                  class="border-b hover:bg-muted/50"
                >
                  <td class="py-2 px-4">{{ formatFullDate(day.date) }}</td>
                  <td class="text-center py-2 px-4">{{ day.sessionCount }}</td>
                  <td class="text-center py-2 px-4">{{ day.totalMinutes }} min</td>
                  <td class="text-center py-2 px-4">{{ day.levelsCompleted }}</td>
                  <td class="text-center py-2 px-4">
                    <div class="flex items-center justify-center gap-1">
                      <StarIcon class="h-3 w-3 text-yellow-500 fill-yellow-500" />
                      {{ day.starsEarned }}
                    </div>
                  </td>
                  <td class="text-center py-2 px-4">
                    <div class="flex items-center justify-center gap-1 text-green-600">
                      <CheckCircleIcon class="h-3 w-3" />
                      {{ day.correctExercises }}
                    </div>
                  </td>
                  <td class="text-center py-2 px-4">
                    <div class="flex items-center justify-center gap-1 text-red-500">
                      <XCircleIcon class="h-3 w-3" />
                      {{ day.incorrectExercises }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <p v-if="!dailyUsage.length" class="text-sm text-muted-foreground text-center py-4">
              Sin datos de uso
            </p>
          </div>
        </CardContent>
      </Card>
    </template>

    <!-- Not Found State -->
    <div v-else class="text-center py-12">
      <BarChart3Icon class="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p class="text-muted-foreground">No se encontraron analíticas para este niño</p>
      <Button variant="outline" class="mt-4" @click="goBack">
        Volver a analíticas
      </Button>
    </div>
  </div>
</template>

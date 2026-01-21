<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { LearningSession } from '~/modules/progress/types'
import type { ColumnDef } from '~/components/shared/DataTable/types'
import { useProgress } from '~/modules/progress/composables/useProgress'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import {
  TrendingUpIcon,
  BookOpenIcon,
  ClockIcon,
  TargetIcon,
  UsersIcon,
  CalendarIcon,
  SearchIcon,
  XIcon,
  EyeIcon,
  BarChart3Icon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const {
  sessions,
  stats,
  loading,
  error,
  total,
  page,
  limit,
  fetchStats,
  fetchSessions,
  clearError,
} = useProgress()

// Estado local
const childProfileFilter = ref('')
const loadingStats = ref(true)

// Definir columnas de la tabla
const columns: ColumnDef<LearningSession>[] = [
  {
    key: 'childName',
    label: 'Niño',
    sortable: true,
  },
  {
    key: 'parentInfo',
    label: 'Padre/Madre',
    sortable: false,
  },
  {
    key: 'sessionDate',
    label: 'Fecha',
    sortable: true,
    align: 'center',
  },
  {
    key: 'durationMinutes',
    label: 'Duración',
    sortable: true,
    align: 'center',
  },
  {
    key: 'exercisesCompleted',
    label: 'Ejercicios',
    sortable: true,
    align: 'center',
  },
  {
    key: 'accuracyPercentage',
    label: 'Precisión',
    sortable: true,
    align: 'center',
  },
  {
    key: 'focusArea',
    label: 'Área',
    sortable: false,
    align: 'center',
  },
  {
    key: 'actions',
    label: 'Acciones',
    sortable: false,
    align: 'center',
    width: '100px',
  },
]

// Formatear los datos para la tabla
const formattedSessions = computed(() => {
  return sessions.value.map((session) => ({
    ...session,
    childName: session.childProfile?.name || 'N/A',
    parentInfo: session.childProfile?.parent
      ? `${session.childProfile.parent.firstName} ${session.childProfile.parent.lastName}`
      : 'N/A',
  }))
})

// Cargar datos al montar
onMounted(async () => {
  await Promise.all([
    loadStats(),
    loadSessions(),
  ])
})

// Cargar estadísticas
const loadStats = async () => {
  loadingStats.value = true
  try {
    await fetchStats()
  } catch (e) {
    console.error('Error loading stats:', e)
  } finally {
    loadingStats.value = false
  }
}

// Cargar sesiones
const loadSessions = async () => {
  try {
    await fetchSessions({
      page: page.value,
      limit: limit.value,
      childProfileId: childProfileFilter.value || undefined,
    })
  } catch (e) {
    console.error('Error loading sessions:', e)
  }
}

// Manejar cambio de página
const handlePageChange = async (newPage: number) => {
  page.value = newPage
  await loadSessions()
}

// Aplicar filtro de niño
const applyChildFilter = async () => {
  page.value = 1
  await loadSessions()
}

// Limpiar filtro
const clearFilter = async () => {
  childProfileFilter.value = ''
  page.value = 1
  await loadSessions()
}

// Navegar a detalle del niño
const goToChildProgress = (session: LearningSession) => {
  if (session.childProfileId) {
    router.push(`/progress/${session.childProfileId}`)
  }
}

// Formatear fecha
const formatDate = (date: string) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Obtener variante del badge según el nivel de precisión
const getAccuracyVariant = (accuracy: number) => {
  if (accuracy >= 80) return 'default'
  if (accuracy >= 60) return 'secondary'
  return 'destructive'
}

// Traducir área de enfoque
const translateFocusArea = (area: string | null) => {
  if (!area) return '-'
  const translations: Record<string, string> = {
    letters: 'Letras',
    syllables: 'Sílabas',
    words: 'Palabras',
    reading: 'Lectura',
    writing: 'Escritura',
  }
  return translations[area.toLowerCase()] || area
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
          <TrendingUpIcon class="h-8 w-8 text-emerald-500" />
          Progreso de Aprendizaje
        </h1>
        <p class="text-muted-foreground mt-1">
          Monitorea el progreso de aprendizaje de los niños en Letrito
        </p>
      </div>
    </div>

    <!-- Tarjetas de estadísticas -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Niños con progreso -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Niños Activos</CardTitle>
          <UsersIcon class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ loadingStats ? '...' : (stats?.uniqueChildren || 0) }}
          </div>
          <p class="text-xs text-muted-foreground">Con progreso registrado</p>
        </CardContent>
      </Card>

      <!-- Total sesiones -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Sesiones</CardTitle>
          <BookOpenIcon class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ loadingStats ? '...' : (stats?.totalSessions || 0) }}
          </div>
          <p class="text-xs text-muted-foreground">
            {{ stats?.sessionsThisWeek || 0 }} esta semana
          </p>
        </CardContent>
      </Card>

      <!-- Tiempo total -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Tiempo Practicado</CardTitle>
          <ClockIcon class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ loadingStats ? '...' : (stats?.totalMinutes || 0) }} min
          </div>
          <p class="text-xs text-muted-foreground">
            {{ stats?.totalExercises || 0 }} ejercicios
          </p>
        </CardContent>
      </Card>

      <!-- Precisión promedio -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Precisión Promedio</CardTitle>
          <TargetIcon class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ loadingStats ? '...' : (stats?.averageAccuracy || 0) }}%
          </div>
          <p class="text-xs text-muted-foreground">En todas las sesiones</p>
        </CardContent>
      </Card>
    </div>

    <!-- Estadísticas por nivel de dominio -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card class="border-l-4 border-l-gray-400">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium">Sin Iniciar</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-xl font-bold text-gray-600">
            {{ loadingStats ? '...' : (stats?.masteryLevels?.not_started || 0) }}
          </div>
        </CardContent>
      </Card>

      <Card class="border-l-4 border-l-yellow-400">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium">Aprendiendo</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-xl font-bold text-yellow-600">
            {{ loadingStats ? '...' : (stats?.masteryLevels?.learning || 0) }}
          </div>
        </CardContent>
      </Card>

      <Card class="border-l-4 border-l-blue-400">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium">Practicando</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-xl font-bold text-blue-600">
            {{ loadingStats ? '...' : (stats?.masteryLevels?.practicing || 0) }}
          </div>
        </CardContent>
      </Card>

      <Card class="border-l-4 border-l-green-400">
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium">Dominado</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-xl font-bold text-green-600">
            {{ loadingStats ? '...' : (stats?.masteryLevels?.mastered || 0) }}
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filtros para sesiones -->
    <div class="bg-card rounded-lg border p-4 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold">Historial de Sesiones</h2>
        <div class="text-sm text-muted-foreground">
          {{ total }} sesión{{ total === 1 ? '' : 'es' }}
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="flex gap-2">
          <Input
            v-model="childProfileFilter"
            placeholder="Filtrar por ID de niño..."
            @keyup.enter="applyChildFilter"
          />
          <Button @click="applyChildFilter" :disabled="loading">
            Filtrar
          </Button>
          <Button
            v-if="childProfileFilter"
            variant="outline"
            @click="clearFilter"
            :disabled="loading"
          >
            <XIcon class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
      <div class="flex items-center justify-between">
        <p>{{ error }}</p>
        <Button variant="ghost" size="sm" @click="clearError">
          <XIcon class="h-4 w-4" />
        </Button>
      </div>
    </div>

    <!-- Tabla de sesiones -->
    <DataTable
      :data="formattedSessions"
      :columns="columns"
      :loading="loading"
      :pagination="{
        page,
        pageSize: limit,
        total,
      }"
      empty-message="No se encontraron sesiones de aprendizaje"
      row-key="id"
      @page-change="handlePageChange"
    >
      <!-- Columna de niño -->
      <template #cell-childName="{ row }">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <BookOpenIcon class="h-4 w-4 text-emerald-500" />
          </div>
          <span class="font-medium">{{ row.childName }}</span>
        </div>
      </template>

      <!-- Columna de fecha -->
      <template #cell-sessionDate="{ row }">
        {{ formatDate(row.sessionDate) }}
      </template>

      <!-- Columna de duración -->
      <template #cell-durationMinutes="{ row }">
        <span class="font-medium">{{ row.durationMinutes }} min</span>
      </template>

      <!-- Columna de ejercicios -->
      <template #cell-exercisesCompleted="{ row }">
        <span class="font-medium">{{ row.exercisesCompleted }}</span>
        <span class="text-muted-foreground text-sm"> / {{ row.correctCount }} correctos</span>
      </template>

      <!-- Columna de precisión -->
      <template #cell-accuracyPercentage="{ row }">
        <Badge :variant="getAccuracyVariant(row.accuracyPercentage)">
          {{ row.accuracyPercentage }}%
        </Badge>
      </template>

      <!-- Columna de área de enfoque -->
      <template #cell-focusArea="{ row }">
        <Badge variant="outline">
          {{ translateFocusArea(row.focusArea) }}
        </Badge>
      </template>

      <!-- Columna de acciones -->
      <template #cell-actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            @click="goToChildProgress(row)"
            title="Ver progreso del niño"
          >
            <BarChart3Icon class="h-4 w-4" />
          </Button>
        </div>
      </template>
    </DataTable>
  </div>
</template>

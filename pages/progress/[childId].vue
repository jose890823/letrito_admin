<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import type { ElementProgress, MasteryLevel } from '~/modules/progress/types'
import { useProgress } from '~/modules/progress/composables/useProgress'
import { useChildrenProfiles } from '~/modules/children-profiles/composables/useChildrenProfiles'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import {
  TrendingUpIcon,
  BookOpenIcon,
  ClockIcon,
  TargetIcon,
  StarIcon,
  CalendarIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CircleIcon,
  SparklesIcon,
  BabyIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const route = useRoute()
const childId = computed(() => route.params.childId as string)

const {
  currentSummary,
  currentLevel,
  currentWeeklyActivity,
  currentSessionHistory,
  currentLettersProgress,
  currentTimeline,
  loading,
  error,
  fetchChildSummary,
  fetchChildLevel,
  fetchChildWeeklyActivity,
  fetchChildSessions,
  fetchChildLettersProgress,
  fetchChildTimeline,
} = useProgress()

const { currentChild, fetchChild } = useChildrenProfiles()

// Cargar datos al montar
onMounted(async () => {
  if (childId.value) {
    await Promise.all([
      fetchChild(childId.value),
      fetchChildSummary(childId.value),
      fetchChildLevel(childId.value),
      fetchChildWeeklyActivity(childId.value),
      fetchChildSessions(childId.value, { limit: 5 }),
      fetchChildLettersProgress(childId.value),
      fetchChildTimeline(childId.value, { limit: 10 }),
    ])
  }
})

// Volver a la lista
const goBack = () => {
  router.push('/progress')
}

// Ir al perfil del niño
const goToChildProfile = () => {
  if (childId.value) {
    router.push(`/children/${childId.value}`)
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

// Formatear fecha y hora
const formatDateTime = (date: string) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Obtener color del nivel de dominio
const getMasteryColor = (level: MasteryLevel) => {
  switch (level) {
    case 'mastered':
      return 'text-green-500 bg-green-100 dark:bg-green-900/30'
    case 'practicing':
      return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30'
    case 'learning':
      return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30'
    default:
      return 'text-gray-400 bg-gray-100 dark:bg-gray-900/30'
  }
}

// Traducir nivel de dominio
const translateMastery = (level: MasteryLevel) => {
  switch (level) {
    case 'mastered':
      return 'Dominado'
    case 'practicing':
      return 'Practicando'
    case 'learning':
      return 'Aprendiendo'
    default:
      return 'Sin iniciar'
  }
}

// Obtener variante del badge según la precisión
const getAccuracyVariant = (accuracy: number) => {
  if (accuracy >= 80) return 'default'
  if (accuracy >= 60) return 'secondary'
  return 'destructive'
}

// Calcular progreso total de letras (lectura + escritura)
const lettersProgressPercent = computed(() => {
  if (!currentSummary.value) return 0
  const letters = currentSummary.value.letters
  if (letters.totalElements === 0) return 0
  return Math.round((letters.masteredElements / letters.totalElements) * 100)
})

// Días de la semana
const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Button variant="outline" size="sm" @click="goBack">
          <ArrowLeftIcon class="h-4 w-4 mr-2" />
          Volver
        </Button>
        <div>
          <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUpIcon class="h-8 w-8 text-emerald-500" />
            Progreso de {{ currentChild?.name || '...' }}
          </h1>
          <p class="text-muted-foreground mt-1">
            Detalle del progreso de aprendizaje
          </p>
        </div>
      </div>
      <Button variant="outline" @click="goToChildProfile">
        <BabyIcon class="h-4 w-4 mr-2" />
        Ver Perfil
      </Button>
    </div>

    <!-- Tarjetas de resumen -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Nivel general -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Nivel General</CardTitle>
          <StarIcon class="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-yellow-500">
            {{ currentLevel?.overallLevel || 1 }}
          </div>
          <div class="mt-2">
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                class="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                :style="{ width: `${((currentLevel?.totalXp || 0) % (currentLevel?.xpForNextLevel || 100)) / (currentLevel?.xpForNextLevel || 100) * 100}%` }"
              />
            </div>
            <p class="text-xs text-muted-foreground mt-1">
              {{ currentLevel?.totalXp || 0 }} / {{ currentLevel?.xpForNextLevel || 100 }} XP
            </p>
          </div>
        </CardContent>
      </Card>

      <!-- Total dominado -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Dominado</CardTitle>
          <CheckCircleIcon class="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-green-500">
            {{ currentLevel?.totalMastered || 0 }}
          </div>
          <p class="text-xs text-muted-foreground">
            {{ currentLevel?.lettersMastered || 0 }} letras,
            {{ currentLevel?.syllablesMastered || 0 }} sílabas,
            {{ currentLevel?.wordsMastered || 0 }} palabras
          </p>
        </CardContent>
      </Card>

      <!-- Días activos -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Días Activos</CardTitle>
          <CalendarIcon class="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-blue-500">
            {{ currentWeeklyActivity?.activeDays || 0 }}/7
          </div>
          <p class="text-xs text-muted-foreground">
            Racha actual: {{ currentWeeklyActivity?.currentStreak || 0 }} días
          </p>
        </CardContent>
      </Card>

      <!-- Tiempo esta semana -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Tiempo Semanal</CardTitle>
          <ClockIcon class="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-purple-500">
            {{ currentWeeklyActivity?.totalMinutes || 0 }}
          </div>
          <p class="text-xs text-muted-foreground">
            minutos de práctica
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- Actividad semanal y progreso por categoría -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Actividad semanal -->
      <Card>
        <CardHeader>
          <CardTitle>Actividad Semanal</CardTitle>
          <CardDescription>
            {{ currentWeeklyActivity?.weekStartDate ? formatDate(currentWeeklyActivity.weekStartDate) : '' }} -
            {{ currentWeeklyActivity?.weekEndDate ? formatDate(currentWeeklyActivity.weekEndDate) : '' }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div class="flex justify-between items-end h-32 gap-2">
            <div
              v-for="(day, index) in currentWeeklyActivity?.dailyActivity || []"
              :key="day.date"
              class="flex flex-col items-center flex-1"
            >
              <div
                class="w-full bg-emerald-100 dark:bg-emerald-900/30 rounded-t transition-all duration-300"
                :class="{ 'bg-emerald-500 dark:bg-emerald-600': day.practiced }"
                :style="{ height: `${Math.max(10, Math.min(100, day.minutesPracticed * 2))}px` }"
              />
              <span class="text-xs text-muted-foreground mt-2">{{ weekDays[index] }}</span>
              <span class="text-xs text-muted-foreground">{{ day.minutesPracticed }}m</span>
            </div>
          </div>
          <div class="mt-4 flex justify-between text-sm">
            <span class="text-muted-foreground">
              Precisión promedio: <strong>{{ currentWeeklyActivity?.averageAccuracy || 0 }}%</strong>
            </span>
            <span class="text-muted-foreground">
              Ejercicios: <strong>{{ currentWeeklyActivity?.totalExercises || 0 }}</strong>
            </span>
          </div>
        </CardContent>
      </Card>

      <!-- Progreso por categoría -->
      <Card>
        <CardHeader>
          <CardTitle>Progreso por Categoría</CardTitle>
          <CardDescription>Niveles de lectura y escritura</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <!-- Letras -->
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="font-medium">Letras</span>
              <span class="text-muted-foreground">
                {{ currentSummary?.letters?.masteredElements || 0 }}/{{ currentSummary?.letters?.totalElements || 0 }}
              </span>
            </div>
            <div class="flex gap-2">
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Lectura Nv.{{ currentLevel?.lettersReadingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.letters?.avgReadingAccuracy || 0}%` }"
                  />
                </div>
              </div>
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Escritura Nv.{{ currentLevel?.lettersWritingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.letters?.avgWritingAccuracy || 0}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Sílabas -->
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="font-medium">Sílabas</span>
              <span class="text-muted-foreground">
                {{ currentSummary?.syllables?.masteredElements || 0 }}/{{ currentSummary?.syllables?.totalElements || 0 }}
              </span>
            </div>
            <div class="flex gap-2">
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Lectura Nv.{{ currentLevel?.syllablesReadingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.syllables?.avgReadingAccuracy || 0}%` }"
                  />
                </div>
              </div>
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Escritura Nv.{{ currentLevel?.syllablesWritingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.syllables?.avgWritingAccuracy || 0}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Palabras -->
          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="font-medium">Palabras</span>
              <span class="text-muted-foreground">
                {{ currentSummary?.words?.masteredElements || 0 }}/{{ currentSummary?.words?.totalElements || 0 }}
              </span>
            </div>
            <div class="flex gap-2">
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Lectura Nv.{{ currentLevel?.wordsReadingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.words?.avgReadingAccuracy || 0}%` }"
                  />
                </div>
              </div>
              <div class="flex-1">
                <div class="text-xs text-muted-foreground mb-1">Escritura Nv.{{ currentLevel?.wordsWritingLevel || 1 }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    class="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${currentSummary?.words?.avgWritingAccuracy || 0}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Progreso de letras y línea de tiempo -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Progreso de letras -->
      <Card>
        <CardHeader>
          <CardTitle>Progreso de Letras</CardTitle>
          <CardDescription>Estado de dominio de cada letra</CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="currentLettersProgress && currentLettersProgress.length > 0" class="grid grid-cols-7 gap-2">
            <div
              v-for="letter in currentLettersProgress"
              :key="letter.elementId"
              class="relative flex items-center justify-center w-10 h-10 rounded-lg text-sm font-bold transition-all"
              :class="getMasteryColor(letter.readingMastery === 'mastered' && letter.writingMastery === 'mastered' ? 'mastered' : letter.readingMastery === 'mastered' || letter.writingMastery === 'mastered' ? 'practicing' : letter.readingMastery !== 'not_started' || letter.writingMastery !== 'not_started' ? 'learning' : 'not_started')"
              :title="`${letter.elementId}: Lectura ${letter.readingAccuracy}%, Escritura ${letter.writingAccuracy}%`"
            >
              {{ letter.elementId }}
              <CheckCircleIcon
                v-if="letter.readingMastery === 'mastered' && letter.writingMastery === 'mastered'"
                class="absolute -top-1 -right-1 h-4 w-4 text-green-500"
              />
            </div>
          </div>
          <div v-else class="text-center text-muted-foreground py-8">
            No hay progreso de letras registrado
          </div>
        </CardContent>
      </Card>

      <!-- Línea de tiempo -->
      <Card>
        <CardHeader>
          <CardTitle>Logros Recientes</CardTitle>
          <CardDescription>Últimos elementos dominados</CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="currentTimeline && currentTimeline.events.length > 0" class="space-y-4">
            <div
              v-for="event in currentTimeline.events"
              :key="event.date"
              class="flex items-start gap-3"
            >
              <div class="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <SparklesIcon class="h-4 w-4 text-green-500" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium">{{ event.description }}</p>
                <p class="text-xs text-muted-foreground">{{ formatDateTime(event.date) }}</p>
              </div>
            </div>
          </div>
          <div v-else class="text-center text-muted-foreground py-8">
            No hay logros registrados todavía
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Historial de sesiones recientes -->
    <Card>
      <CardHeader>
        <CardTitle>Sesiones Recientes</CardTitle>
        <CardDescription>Últimas sesiones de práctica</CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="currentSessionHistory && currentSessionHistory.sessions.length > 0" class="space-y-3">
          <div
            v-for="session in currentSessionHistory.sessions"
            :key="session.id"
            class="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <BookOpenIcon class="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p class="font-medium">{{ formatDate(session.sessionDate) }}</p>
                <p class="text-sm text-muted-foreground">
                  {{ session.durationMinutes }} min · {{ session.exercisesCompleted }} ejercicios
                </p>
              </div>
            </div>
            <div class="text-right">
              <Badge :variant="getAccuracyVariant(session.accuracyPercentage)">
                {{ session.accuracyPercentage }}%
              </Badge>
              <p class="text-xs text-muted-foreground mt-1">
                {{ session.focusArea || 'General' }}
              </p>
            </div>
          </div>
        </div>
        <div v-else class="text-center text-muted-foreground py-8">
          No hay sesiones registradas
        </div>
      </CardContent>
    </Card>
  </div>
</template>

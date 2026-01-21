<script setup lang="ts">
import { useDashboard } from '~/modules/dashboard/composables/useDashboard'
import { useAuth } from '~/modules/auth/composables/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Badge } from '~/components/ui/badge'
import {
  UsersIcon,
  BabyIcon,
  BarChart3Icon,
  StarIcon,
  ActivityIcon,
  TrendingUpIcon,
  ClockIcon,
  Loader2Icon,
  ArrowUpRightIcon,
  CrownIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth'],
})

const { user } = useAuth()
const { stats, loading, error, fetchStats, clearError } = useDashboard()

// Cargar datos al montar
onMounted(async () => {
  await fetchStats(7)
})

// Formatear fecha
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Formatear fecha corta para timeline
const formatShortDate = (date: string) => {
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  })
}

// Obtener máximo del timeline para el gráfico
const timelineMax = computed(() => {
  if (!stats.value?.timeline?.length) return 1
  return Math.max(...stats.value.timeline.map(t => t.count), 1)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p class="text-muted-foreground">
        Bienvenido<ClientOnly>, {{ user?.firstName }} {{ user?.lastName }}</ClientOnly>
      </p>
    </div>

    <ClientOnly>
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

      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <Loader2Icon class="h-8 w-8 animate-spin text-muted-foreground" />
      </div>

      <template v-else-if="stats">
      <!-- Stats Cards - Row 1 -->
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Total Usuarios</CardTitle>
            <UsersIcon class="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.users?.total ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              +{{ stats.users?.today ?? 0 }} hoy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Perfiles de Niños</CardTitle>
            <BabyIcon class="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.children?.total ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              +{{ stats.children?.today ?? 0 }} hoy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Usuarios Premium</CardTitle>
            <CrownIcon class="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.users?.premium ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stats.users?.free ?? 0 }} gratuitos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Activos Hoy</CardTitle>
            <ActivityIcon class="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.usage?.activeToday ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stats.usage?.activePeriod ?? 0 }} últimos {{ stats.periodDays ?? 7 }} días
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Stats Cards - Row 2 -->
      <div class="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Tiempo Promedio</CardTitle>
            <ClockIcon class="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.usage?.avgSessionMinutes ?? 0 }} min</div>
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
            <div class="text-2xl font-bold">{{ stats.usage?.totalStars ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              ganadas por niños
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Nuevos ({{ stats.periodDays ?? 7 }}d)</CardTitle>
            <TrendingUpIcon class="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.users?.period ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              usuarios registrados
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Timeline & Lists -->
      <div class="grid gap-4 lg:grid-cols-2">
        <!-- Activity Timeline -->
        <Card>
          <CardHeader>
            <CardTitle>Registros Recientes</CardTitle>
            <CardDescription>Nuevos usuarios por día (últimos {{ stats.periodDays ?? 7 }} días)</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div
                v-for="entry in (stats.timeline ?? [])"
                :key="entry.date"
                class="flex items-center gap-3"
              >
                <span class="w-16 text-xs text-muted-foreground">
                  {{ formatShortDate(entry.date) }}
                </span>
                <div class="flex-1 h-6 bg-muted rounded overflow-hidden">
                  <div
                    class="h-full bg-violet-500 rounded transition-all"
                    :style="{ width: `${(entry.count / timelineMax) * 100}%` }"
                  />
                </div>
                <span class="w-10 text-xs font-medium text-right">
                  {{ entry.count }}
                </span>
              </div>
              <p v-if="!stats.timeline?.length" class="text-sm text-muted-foreground text-center py-4">
                Sin actividad reciente
              </p>
            </div>
          </CardContent>
        </Card>

        <!-- Recent Users -->
        <Card>
          <CardHeader>
            <CardTitle>Usuarios Recientes</CardTitle>
            <CardDescription>Últimos registros</CardDescription>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="recentUser in (stats.recentUsers ?? [])"
                :key="recentUser.id"
                class="flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <span class="text-xs font-medium">
                      {{ recentUser.name?.charAt(0)?.toUpperCase() ?? '?' }}
                    </span>
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="text-sm font-medium">{{ recentUser.name ?? 'Sin nombre' }}</p>
                      <Badge v-if="recentUser.isPremium" variant="secondary" class="text-xs">
                        Premium
                      </Badge>
                    </div>
                    <p class="text-xs text-muted-foreground">{{ recentUser.email ?? '' }}</p>
                  </div>
                </div>
                <span class="text-xs text-muted-foreground">
                  {{ recentUser.createdAt ? formatDate(recentUser.createdAt) : '' }}
                </span>
              </div>
              <p v-if="!stats.recentUsers?.length" class="text-sm text-muted-foreground text-center py-4">
                Sin usuarios recientes
              </p>
              <NuxtLink
                v-else
                to="/users"
                class="flex items-center gap-1 text-sm text-primary hover:underline pt-2"
              >
                Ver todos
                <ArrowUpRightIcon class="h-3 w-3" />
              </NuxtLink>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Recent Children Profiles -->
      <Card v-if="stats.recentChildren?.length > 0">
        <CardHeader>
          <CardTitle>Perfiles de Niños Recientes</CardTitle>
          <CardDescription>Últimos perfiles creados</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div
              v-for="child in stats.recentChildren"
              :key="child.id"
              class="flex items-center justify-between p-3 rounded-lg border"
            >
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                  <BabyIcon class="h-5 w-5 text-violet-500" />
                </div>
                <div>
                  <p class="font-medium">{{ child.name }}</p>
                  <p class="text-sm text-muted-foreground">Padre: {{ child.parentName }}</p>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="text-right">
                  <p class="text-sm font-medium">Nivel {{ child.currentLevel }}</p>
                  <div class="flex items-center gap-1 text-xs text-muted-foreground">
                    <StarIcon class="h-3 w-3 text-yellow-500" />
                    {{ child.totalStars }}
                  </div>
                </div>
                <span class="text-xs text-muted-foreground">
                  {{ formatDate(child.createdAt) }}
                </span>
              </div>
            </div>
            <NuxtLink
              to="/children"
              class="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Ver todos
              <ArrowUpRightIcon class="h-3 w-3" />
            </NuxtLink>
          </div>
        </CardContent>
      </Card>
      </template>

      <!-- Empty State -->
      <div v-else-if="!loading && !error" class="text-center py-12">
        <p class="text-muted-foreground">No se pudieron cargar las estadísticas</p>
      </div>

      <template #fallback>
        <div class="flex items-center justify-center py-12">
          <Loader2Icon class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>

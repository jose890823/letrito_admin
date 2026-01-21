<script setup lang="ts">
import { useDashboard } from '~/modules/dashboard/composables/useDashboard'
import { useAuth } from '~/modules/auth/composables/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  UsersIcon,
  CreditCardIcon,
  SparklesIcon,
  FlameIcon,
  ActivityIcon,
  LayersIcon,
  TrendingUpIcon,
  Loader2Icon,
  ArrowUpRightIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth'],
})

const { user, isAuthenticated, initAuth } = useAuth()
const { stats, loading, error, fetchStats, clearError } = useDashboard()

// Cargar datos al montar
onMounted(async () => {
  await initAuth()

  if (!isAuthenticated.value) {
    navigateTo('/login')
    return
  }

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

// Badge variant para status de suscripción
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
      return { variant: 'default' as const, label: 'Activa' }
    case 'pending_payment':
      return { variant: 'secondary' as const, label: 'Trial' }
    case 'cancelled':
      return { variant: 'destructive' as const, label: 'Cancelada' }
    default:
      return { variant: 'outline' as const, label: status }
  }
}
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
              +{{ stats.users?.today ?? 0 }} hoy · {{ stats.users?.active ?? 0 }} activos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Suscripciones Activas</CardTitle>
            <CreditCardIcon class="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.subscriptions?.active ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stats.subscriptions?.trial ?? 0 }} en trial
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Generaciones Hoy</CardTitle>
            <SparklesIcon class="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.generations?.today ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stats.generations?.period ?? 0 }} últimos {{ stats.periodDays ?? 7 }} días
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Rachas Activas</CardTitle>
            <FlameIcon class="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.streaks?.activeToday ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              Promedio: {{ stats.streaks?.average ?? 0 }} días
            </p>
          </CardContent>
        </Card>
      </div>

      <!-- Stats Cards - Row 2 -->
      <div class="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Eventos Hoy</CardTitle>
            <ActivityIcon class="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.events?.today ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              {{ stats.events?.period ?? 0 }} en {{ stats.periodDays ?? 7 }} días
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Nichos Activos</CardTitle>
            <LayersIcon class="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.niches?.active ?? 0 }}</div>
            <p class="text-xs text-muted-foreground">
              de {{ stats.niches?.total ?? 0 }} totales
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
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>Eventos por día (últimos {{ stats.periodDays ?? 7 }} días)</CardDescription>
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
                    class="h-full bg-indigo-500 rounded transition-all"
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
                    <p class="text-sm font-medium">{{ recentUser.name ?? 'Sin nombre' }}</p>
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

      <!-- Recent Subscriptions -->
      <Card v-if="stats.recentSubscriptions?.length > 0">
        <CardHeader>
          <CardTitle>Suscripciones Recientes</CardTitle>
          <CardDescription>Últimas suscripciones activas</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div
              v-for="sub in stats.recentSubscriptions"
              :key="sub.id"
              class="flex items-center justify-between p-3 rounded-lg border"
            >
              <div>
                <p class="font-medium">{{ sub.userName }}</p>
                <p class="text-sm text-muted-foreground">{{ sub.userEmail }}</p>
              </div>
              <div class="flex items-center gap-3">
                <Badge :variant="getStatusBadge(sub.status).variant">
                  {{ getStatusBadge(sub.status).label }}
                </Badge>
                <span class="text-xs text-muted-foreground">
                  {{ formatDate(sub.createdAt) }}
                </span>
              </div>
            </div>
            <NuxtLink
              to="/subscriptions"
              class="flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Ver todas
              <ArrowUpRightIcon class="h-3 w-3" />
            </NuxtLink>
          </div>
        </CardContent>
      </Card>

      </template>

      <!-- Empty State -->
      <div v-else-if="!loading && !error" class="text-center py-12">
        <p class="text-muted-foreground">No se pudieron cargar las estadísticas</p>
        <Button @click="fetchStats(7)" variant="outline" class="mt-4">
          Reintentar
        </Button>
      </div>

      <template #fallback>
        <div class="flex items-center justify-center py-12">
          <Loader2Icon class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </template>
    </ClientOnly>
  </div>
</template>

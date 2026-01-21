<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Niche } from '~/modules/niches/types'
import type { ColumnDef } from '~/components/shared/DataTable/types'
import { useNiches } from '~/modules/niches/composables/useNiches'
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const {
  niches,
  loading,
  error,
  fetchNiches,
  toggleActive,
  deleteNiche,
  clearError,
} = useNiches()

// Estado local
const statusFilter = ref<string>('all')
const showDeleteDialog = ref(false)
const nicheToDelete = ref<Niche | null>(null)
const deleting = ref(false)

// Definir columnas de la tabla
const columns: ColumnDef<Niche>[] = [
  // {
  //   key: 'sortOrder',
  //   label: '#',
  //   sortable: true,
  //   width: '60px',
  // },
  {
    key: 'name',
    label: 'Nombre',
    sortable: true,
  },
  {
    key: 'slug',
    label: 'Slug',
    sortable: true,
  },
  {
    key: 'description',
    label: 'Descripción',
    sortable: false,
  },
  {
    key: 'isActive',
    label: 'Estado',
    sortable: true,
  },
  {
    key: 'actions',
    label: 'Acciones',
    sortable: false,
    align: 'center',
    width: '200px',
  },
]

// Filtrar nichos según estado
const filteredNiches = computed(() => {
  let filtered = [...niches.value]

  // Ordenar por sortOrder
  filtered.sort((a, b) => a.sortOrder - b.sortOrder)

  if (statusFilter.value !== 'all') {
    const isActive = statusFilter.value === 'active'
    filtered = filtered.filter((n) => n.isActive === isActive)
  }

  return filtered
})

// Estadísticas
const stats = computed(() => ({
  total: niches.value.length,
  active: niches.value.filter((n) => n.isActive).length,
  inactive: niches.value.filter((n) => !n.isActive).length,
}))

// Cargar datos al montar
onMounted(async () => {
  await loadNiches()
})

// Cargar nichos
const loadNiches = async () => {
  try {
    await fetchNiches()
  } catch (e) {
    console.error('Error loading niches:', e)
  }
}

// Navegar a crear nicho
const goToCreate = () => {
  router.push('/niches/create')
}

// Navegar a editar nicho
const goToEdit = (niche: Niche) => {
  router.push(`/niches/${niche.id}/edit`)
}

// Toggle estado activo
const handleToggleActive = async (niche: Niche) => {
  try {
    await toggleActive(niche.id)
  } catch (e) {
    console.error('Error toggling niche:', e)
  }
}

// Confirmar eliminación
const confirmDelete = (niche: Niche) => {
  nicheToDelete.value = niche
  showDeleteDialog.value = true
}

// Eliminar nicho
const handleDelete = async () => {
  if (!nicheToDelete.value) return

  deleting.value = true
  try {
    await deleteNiche(nicheToDelete.value.id)
    showDeleteDialog.value = false
    nicheToDelete.value = null
    await loadNiches()
  } catch (e) {
    console.error('Error deleting niche:', e)
  } finally {
    deleting.value = false
  }
}

// Cancelar eliminación
const cancelDelete = () => {
  showDeleteDialog.value = false
  nicheToDelete.value = null
}

// Obtener icono del nicho
const getNicheIcon = (iconName: string) => {
  // Mapeo de algunos iconos comunes
  const iconMap: Record<string, string> = {
    laugh: 'M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10z',
    'message-circle': 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
    sparkles: 'M12 3L14 9L20 9L15 13L17 20L12 16L7 20L9 13L4 9L10 9L12 3',
    lightbulb: 'M9 18h6M12 2a7 7 0 0 0-4.5 12.4 3 3 0 0 1 1 2.2V17h7v-.4a3 3 0 0 1 1-2.2A7 7 0 0 0 12 2z',
    brain: 'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z',
    'trending-up': 'M22 7L13.5 15.5L8.5 10.5L2 17 M22 7H15 M22 7V14',
    default: 'M12 3L14 9L20 9L15 13L17 20L12 16L7 20L9 13L4 9L10 9L12 3',
  }
  return iconMap[iconName] || iconMap.default
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Nichos de Contenido</h1>
        <p class="text-muted-foreground mt-1">
          Gestiona los nichos disponibles para generación de contenido
        </p>
      </div>
      <Button @click="goToCreate">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4 mr-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nuevo Nicho
      </Button>
    </div>

    <!-- Estadísticas -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.total }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Activos</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ stats.active }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Inactivos</CardTitle>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
          </svg>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-gray-500">{{ stats.inactive }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- Filtros -->
    <div class="bg-card rounded-lg border p-4">
      <div class="flex gap-4 items-center">
        <div class="w-64">
          <Select v-model="statusFilter">
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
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

    <!-- Tabla de nichos -->
    <DataTable
      :data="filteredNiches"
      :columns="columns"
      :loading="loading"
      empty-message="No se encontraron nichos"
      row-key="id"
    >
      <!-- Columna de orden (comentada) -->
      <!-- <template #cell-sortOrder="{ row }">
        <span class="text-muted-foreground font-mono">{{ row.sortOrder }}</span>
      </template> -->

      <!-- Columna de nombre con icono y color -->
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center"
            :style="{ backgroundColor: row.color + '20' }"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              :stroke="row.color"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path :d="getNicheIcon(row.icon)" />
            </svg>
          </div>
          <span class="font-medium">{{ row.name }}</span>
        </div>
      </template>

      <!-- Columna de slug -->
      <template #cell-slug="{ row }">
        <code class="text-sm bg-muted px-2 py-1 rounded">{{ row.slug }}</code>
      </template>

      <!-- Columna de descripción -->
      <template #cell-description="{ row }">
        <span class="text-sm text-muted-foreground line-clamp-2">{{ row.description }}</span>
      </template>

      <!-- Columna de estado -->
      <template #cell-isActive="{ row }">
        <Badge :variant="row.isActive ? 'default' : 'secondary'">
          {{ row.isActive ? 'Activo' : 'Inactivo' }}
        </Badge>
      </template>

      <!-- Columna de acciones -->
      <template #cell-actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <!-- Botón de activar/desactivar -->
          <Button
            :variant="row.isActive ? 'outline' : 'default'"
            size="sm"
            @click="handleToggleActive(row)"
            :title="row.isActive ? 'Desactivar nicho' : 'Activar nicho'"
          >
            <svg
              v-if="row.isActive"
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 12l5 5L20 7" />
            </svg>
          </Button>

          <!-- Botón de editar -->
          <Button
            variant="outline"
            size="sm"
            @click="goToEdit(row)"
            title="Editar nicho"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </Button>

          <!-- Botón de eliminar -->
          <Button
            variant="destructive"
            size="sm"
            @click="confirmDelete(row)"
            title="Eliminar nicho"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              <line x1="10" x2="10" y1="11" y2="17" />
              <line x1="14" x2="14" y1="11" y2="17" />
            </svg>
          </Button>
        </div>
      </template>
    </DataTable>

    <!-- Diálogo de confirmación de eliminación -->
    <AlertDialog v-model:open="showDeleteDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar nicho?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción desactivará el nicho
            <strong v-if="nicheToDelete"> "{{ nicheToDelete.name }}"</strong>.
            Los usuarios que tengan este nicho seleccionado no podrán generar contenido hasta que elijan otro.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="cancelDelete" :disabled="deleting">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            @click="handleDelete"
            :disabled="deleting"
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {{ deleting ? 'Eliminando...' : 'Eliminar' }}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

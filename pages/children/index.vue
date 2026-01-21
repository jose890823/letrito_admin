<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { ChildProfile } from '~/modules/children-profiles/types'
import type { ColumnDef } from '~/components/shared/DataTable/types'
import { useChildrenProfiles } from '~/modules/children-profiles/composables/useChildrenProfiles'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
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
import {
  BabyIcon,
  Trash2Icon,
  EyeIcon,
  SearchIcon,
  XIcon,
  BarChart3Icon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const {
  children,
  loading,
  error,
  total,
  page,
  limit,
  fetchChildren,
  deleteChild,
  clearError,
} = useChildrenProfiles()

// Estado local
const searchQuery = ref('')
const showDeleteDialog = ref(false)
const childToDelete = ref<ChildProfile | null>(null)
const deleting = ref(false)

// Definir columnas de la tabla
const columns: ColumnDef<ChildProfile>[] = [
  {
    key: 'name',
    label: 'Nombre del Niño',
    sortable: true,
    searchable: true,
  },
  {
    key: 'parentName',
    label: 'Padre/Madre',
    sortable: true,
  },
  {
    key: 'parentEmail',
    label: 'Email Padre',
    sortable: false,
  },
  {
    key: 'birthDate',
    label: 'Fecha Nacimiento',
    sortable: true,
    align: 'center',
  },
  {
    key: 'age',
    label: 'Edad',
    sortable: false,
    align: 'center',
  },
  {
    key: 'isActive',
    label: 'Estado',
    sortable: true,
    align: 'center',
  },
  {
    key: 'createdAt',
    label: 'Creado',
    sortable: true,
    align: 'center',
  },
  {
    key: 'actions',
    label: 'Acciones',
    sortable: false,
    align: 'center',
    width: '150px',
  },
]

// Formatear los datos para la tabla
const formattedChildren = computed(() => {
  return children.value.map((child) => ({
    ...child,
    parentName: child.parent
      ? (child.parent.fullName || `${child.parent.firstName} ${child.parent.lastName}`)
      : 'N/A',
    parentEmail: child.parent?.email || 'N/A',
  }))
})

// Cargar perfiles al montar el componente
onMounted(async () => {
  await loadChildren()
})

// Cargar perfiles de niños
const loadChildren = async () => {
  try {
    await fetchChildren({
      page: page.value,
      limit: limit.value,
      search: searchQuery.value || undefined,
    })
  } catch (e) {
    console.error('Error loading children:', e)
  }
}

// Manejar cambio de página
const handlePageChange = async (newPage: number) => {
  page.value = newPage
  await loadChildren()
}

// Buscar perfiles
const handleSearch = async () => {
  page.value = 1
  await loadChildren()
}

// Limpiar búsqueda
const clearSearch = async () => {
  searchQuery.value = ''
  page.value = 1
  await loadChildren()
}

// Navegar a detalle
const goToDetail = (child: ChildProfile) => {
  router.push(`/children/${child.id}`)
}

// Navegar a analíticas del niño
const goToAnalytics = (child: ChildProfile) => {
  router.push(`/analytics/${child.id}`)
}

// Mostrar diálogo de confirmación de eliminación
const confirmDelete = (child: ChildProfile) => {
  childToDelete.value = child
  showDeleteDialog.value = true
}

// Eliminar perfil
const handleDelete = async () => {
  if (!childToDelete.value) return

  deleting.value = true
  try {
    await deleteChild(childToDelete.value.id)
    showDeleteDialog.value = false
    childToDelete.value = null
    await loadChildren()
  } catch (e) {
    console.error('Error deleting child:', e)
  } finally {
    deleting.value = false
  }
}

// Cancelar eliminación
const cancelDelete = () => {
  showDeleteDialog.value = false
  childToDelete.value = null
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

// Formatear fecha de nacimiento
const formatBirthDate = (date?: string | null) => {
  if (!date) return 'No especificada'
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BabyIcon class="h-8 w-8 text-violet-500" />
          Perfiles de Niños
        </h1>
        <p class="text-muted-foreground mt-1">
          Gestiona los perfiles de niños registrados en Letrito
        </p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="bg-card rounded-lg border p-4 space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Búsqueda -->
        <div class="flex gap-2">
          <div class="relative flex-1">
            <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              placeholder="Buscar por nombre del niño o padre..."
              @keyup.enter="handleSearch"
              class="pl-10"
            />
          </div>
          <Button @click="handleSearch" :disabled="loading">
            Buscar
          </Button>
          <Button
            v-if="searchQuery"
            variant="outline"
            @click="clearSearch"
            :disabled="loading"
          >
            <XIcon class="h-4 w-4" />
          </Button>
        </div>

        <!-- Info de resultados -->
        <div class="flex items-center justify-end text-sm text-muted-foreground">
          {{ total }} perfil{{ total === 1 ? '' : 'es' }} encontrado{{ total === 1 ? '' : 's' }}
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

    <!-- Tabla de perfiles -->
    <DataTable
      :data="formattedChildren"
      :columns="columns"
      :loading="loading"
      :pagination="{
        page,
        pageSize: limit,
        total,
      }"
      empty-message="No se encontraron perfiles de niños"
      row-key="id"
      @page-change="handlePageChange"
    >
      <!-- Columna de nombre con avatar -->
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
            <BabyIcon class="h-5 w-5 text-violet-500" />
          </div>
          <span class="font-medium">{{ row.name }}</span>
        </div>
      </template>

      <!-- Columna de fecha de nacimiento -->
      <template #cell-birthDate="{ row }">
        {{ formatBirthDate(row.birthDate) }}
      </template>

      <!-- Columna de edad -->
      <template #cell-age="{ row }">
        <span v-if="row.age" class="font-medium">{{ row.age }} años</span>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <!-- Columna de estado -->
      <template #cell-isActive="{ row }">
        <Badge :variant="row.isActive ? 'default' : 'destructive'">
          {{ row.isActive ? 'Activo' : 'Inactivo' }}
        </Badge>
      </template>

      <!-- Columna de creado -->
      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>

      <!-- Columna de acciones -->
      <template #cell-actions="{ row }">
        <div class="flex items-center justify-center gap-2">
          <!-- Ver detalle -->
          <Button
            variant="outline"
            size="sm"
            @click="goToDetail(row)"
            title="Ver detalle"
          >
            <EyeIcon class="h-4 w-4" />
          </Button>

          <!-- Ver analíticas -->
          <Button
            variant="outline"
            size="sm"
            @click="goToAnalytics(row)"
            title="Ver analíticas"
          >
            <BarChart3Icon class="h-4 w-4" />
          </Button>

          <!-- Eliminar -->
          <Button
            variant="destructive"
            size="sm"
            @click="confirmDelete(row)"
            title="Eliminar perfil"
          >
            <Trash2Icon class="h-4 w-4" />
          </Button>
        </div>
      </template>
    </DataTable>

    <!-- Diálogo de confirmación de eliminación -->
    <AlertDialog v-model:open="showDeleteDialog">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. Se eliminará permanentemente el perfil de
            <strong v-if="childToDelete">{{ childToDelete.name }}</strong>
            y todo su progreso de aprendizaje.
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

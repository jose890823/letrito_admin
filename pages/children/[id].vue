<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChildrenProfiles } from '~/modules/children-profiles/composables/useChildrenProfiles'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import {
  BabyIcon,
  StarIcon,
  ArrowLeftIcon,
  SaveIcon,
  BarChart3Icon,
  CalendarIcon,
  UserIcon,
  MailIcon,
  BookOpenIcon,
  Loader2Icon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const route = useRoute()
const router = useRouter()
const {
  currentChild,
  loading,
  error,
  fetchChild,
  updateChild,
  clearError,
} = useChildrenProfiles()

// Estado del formulario
const formData = ref({
  name: '',
  birthDate: '',
})
const saving = ref(false)
const saveError = ref<string | null>(null)
const saveSuccess = ref(false)

// Cargar perfil al montar
onMounted(async () => {
  const id = route.params.id as string
  if (id) {
    const child = await fetchChild(id)
    if (child) {
      formData.value.name = child.name
      formData.value.birthDate = child.birthDate
        ? new Date(child.birthDate).toISOString().split('T')[0]
        : ''
    }
  }
})

// Guardar cambios
const handleSave = async () => {
  if (!currentChild.value) return

  saving.value = true
  saveError.value = null
  saveSuccess.value = false

  try {
    await updateChild(currentChild.value.id, {
      name: formData.value.name,
      birthDate: formData.value.birthDate || undefined,
    })
    saveSuccess.value = true
    setTimeout(() => {
      saveSuccess.value = false
    }, 3000)
  } catch (e: any) {
    saveError.value = e.data?.message || e.message || 'Error al guardar cambios'
  } finally {
    saving.value = false
  }
}

// Volver a la lista
const goBack = () => {
  router.push('/children')
}

// Ir a analíticas
const goToAnalytics = () => {
  if (currentChild.value) {
    router.push(`/analytics/${currentChild.value.id}`)
  }
}

// Formatear fecha
const formatDate = (date?: string | null) => {
  if (!date) return 'No especificada'
  return new Date(date).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

// Calcular edad
const calculateAge = (birthDate?: string | null) => {
  if (!birthDate) return null
  const today = new Date()
  const birth = new Date(birthDate)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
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
            <BabyIcon class="h-8 w-8 text-violet-500" />
            Perfil de Niño
          </h1>
          <p class="text-muted-foreground mt-1">
            Detalle y edición del perfil
          </p>
        </div>
      </div>
      <Button v-if="currentChild" variant="outline" @click="goToAnalytics">
        <BarChart3Icon class="h-4 w-4 mr-2" />
        Ver Analíticas
      </Button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-12">
      <Loader2Icon class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
      <p>{{ error }}</p>
      <Button variant="outline" size="sm" class="mt-2" @click="clearError">
        Cerrar
      </Button>
    </div>

    <!-- Content -->
    <template v-else-if="currentChild">
      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Info del Niño -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Formulario de edición -->
          <Card>
            <CardHeader>
              <CardTitle>Información del Niño</CardTitle>
              <CardDescription>Datos básicos del perfil</CardDescription>
            </CardHeader>
            <CardContent class="space-y-4">
              <!-- Nombre -->
              <div class="space-y-2">
                <Label for="name">Nombre</Label>
                <Input
                  id="name"
                  v-model="formData.name"
                  placeholder="Nombre del niño"
                />
              </div>

              <!-- Fecha de nacimiento -->
              <div class="space-y-2">
                <Label for="birthDate">Fecha de Nacimiento</Label>
                <Input
                  id="birthDate"
                  v-model="formData.birthDate"
                  type="date"
                />
              </div>

              <!-- Mensajes de estado -->
              <div v-if="saveError" class="text-destructive text-sm">
                {{ saveError }}
              </div>
              <div v-if="saveSuccess" class="text-green-600 text-sm">
                Cambios guardados correctamente
              </div>

              <!-- Botón guardar -->
              <Button
                @click="handleSave"
                :disabled="saving"
                class="w-full sm:w-auto"
              >
                <SaveIcon v-if="!saving" class="h-4 w-4 mr-2" />
                <Loader2Icon v-else class="h-4 w-4 mr-2 animate-spin" />
                {{ saving ? 'Guardando...' : 'Guardar Cambios' }}
              </Button>
            </CardContent>
          </Card>

          <!-- Información del padre -->
          <Card>
            <CardHeader>
              <CardTitle>Información del Padre/Madre</CardTitle>
              <CardDescription>Usuario asociado al perfil</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <UserIcon class="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p class="text-sm text-muted-foreground">Nombre</p>
                    <p class="font-medium">
                      {{ currentChild.parent?.fullName || `${currentChild.parent?.firstName} ${currentChild.parent?.lastName}` || 'N/A' }}
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <MailIcon class="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p class="text-sm text-muted-foreground">Email</p>
                    <p class="font-medium">{{ currentChild.parent?.email || 'N/A' }}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <!-- Sidebar con estadísticas -->
        <div class="space-y-6">
          <!-- Estado del perfil -->
          <Card>
            <CardHeader>
              <CardTitle>Estado del Perfil</CardTitle>
            </CardHeader>
            <CardContent class="space-y-6">
              <!-- Estado activo -->
              <div class="text-center p-4 rounded-lg" :class="currentChild.isActive ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'">
                <Badge :variant="currentChild.isActive ? 'default' : 'destructive'" class="text-base px-4 py-1">
                  {{ currentChild.isActive ? 'Activo' : 'Inactivo' }}
                </Badge>
                <p class="text-sm text-muted-foreground mt-2">Estado del perfil</p>
              </div>

              <!-- Edad -->
              <div v-if="currentChild.age || calculateAge(currentChild.birthDate)" class="text-center p-4 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                <BookOpenIcon class="h-8 w-8 mx-auto text-violet-500 mb-2" />
                <p class="text-3xl font-bold text-violet-600">
                  {{ currentChild.age || calculateAge(currentChild.birthDate) }}
                </p>
                <p class="text-sm text-muted-foreground">Años de edad</p>
              </div>

              <!-- Última vez que jugó -->
              <div v-if="currentChild.lastPlayedAt" class="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <CalendarIcon class="h-8 w-8 mx-auto text-blue-500 mb-2" />
                <p class="text-lg font-medium text-blue-600">
                  {{ formatDate(currentChild.lastPlayedAt) }}
                </p>
                <p class="text-sm text-muted-foreground">Última sesión</p>
              </div>
            </CardContent>
          </Card>

          <!-- Info adicional -->
          <Card>
            <CardHeader>
              <CardTitle>Información Adicional</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <div class="flex items-center gap-3">
                <CalendarIcon class="h-5 w-5 text-muted-foreground" />
                <div>
                  <p class="text-sm text-muted-foreground">Fecha de nacimiento</p>
                  <p class="font-medium">{{ formatDate(currentChild.birthDate) }}</p>
                  <Badge v-if="calculateAge(currentChild.birthDate)" variant="secondary" class="mt-1">
                    {{ calculateAge(currentChild.birthDate) }} años
                  </Badge>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <CalendarIcon class="h-5 w-5 text-muted-foreground" />
                <div>
                  <p class="text-sm text-muted-foreground">Perfil creado</p>
                  <p class="font-medium">{{ formatDate(currentChild.createdAt) }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <CalendarIcon class="h-5 w-5 text-muted-foreground" />
                <div>
                  <p class="text-sm text-muted-foreground">Última actualización</p>
                  <p class="font-medium">{{ formatDate(currentChild.updatedAt) }}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </template>

    <!-- Not Found State -->
    <div v-else class="text-center py-12">
      <BabyIcon class="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p class="text-muted-foreground">No se encontró el perfil de niño</p>
      <Button variant="outline" class="mt-4" @click="goBack">
        Volver a la lista
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { CreateNicheDto } from '~/modules/niches/types'
import { useNiches } from '~/modules/niches/composables/useNiches'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'
import { Label } from '~/components/ui/label'
import { Switch } from '~/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { TagInput } from '~/components/ui/tag-input'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const router = useRouter()
const { createNiche, loading, error, clearError } = useNiches()

// Estado del formulario
const formData = ref<CreateNicheDto>({
  name: '',
  slug: '',
  description: '',
  icon: 'sparkles',
  color: '#8B5CF6',
  promptTemplate: '',
  toneKeywords: [],
  forbiddenPhrases: [],
  exampleContent: '',
  maxHookLength: 120,
  maxScriptLength: 600,
  sortOrder: 0,
  isActive: true,
})

// Campos de arrays para el formulario con tags
const toneKeywordsTags = ref<string[]>([])
const forbiddenPhrasesTags = ref<string[]>([])

// Generar slug automáticamente
const generateSlug = () => {
  formData.value.slug = formData.value.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Manejar envío del formulario
const handleSubmit = async () => {
  clearError()

  // Validar campos requeridos
  if (!formData.value.name || !formData.value.slug || !formData.value.description || !formData.value.promptTemplate) {
    return
  }

  try {
    // Usar los arrays de tags directamente
    const data: CreateNicheDto = {
      ...formData.value,
      toneKeywords: toneKeywordsTags.value,
      forbiddenPhrases: forbiddenPhrasesTags.value,
    }

    const newNiche = await createNiche(data)

    if (newNiche) {
      router.push('/niches')
    }
  } catch (e) {
    console.error('Error creating niche:', e)
  }
}

// Cancelar y volver a la lista
const handleCancel = () => {
  router.push('/niches')
}

// Volver a la lista
const goBack = () => {
  router.push('/niches')
}

// Lista de iconos disponibles
const availableIcons = [
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'laugh', label: 'Laugh (Chistes)' },
  { value: 'message-circle', label: 'Message (Reflexiones)' },
  { value: 'quote', label: 'Quote (Frases)' },
  { value: 'lightbulb', label: 'Lightbulb (Curiosidades)' },
  { value: 'trending-up', label: 'Trending (Motivación)' },
  { value: 'brain', label: 'Brain' },
  { value: 'heart', label: 'Heart' },
  { value: 'star', label: 'Star' },
  { value: 'zap', label: 'Zap' },
]

// Lista de colores disponibles
const availableColors = [
  { value: '#8B5CF6', label: 'Violeta' },
  { value: '#F59E0B', label: 'Ámbar' },
  { value: '#10B981', label: 'Esmeralda' },
  { value: '#3B82F6', label: 'Azul' },
  { value: '#EF4444', label: 'Rojo' },
  { value: '#EC4899', label: 'Rosa' },
  { value: '#06B6D4', label: 'Cyan' },
  { value: '#F97316', label: 'Naranja' },
]
</script>

<template>
  <div class="container mx-auto py-6 max-w-4xl">
    <!-- Header -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-2">
        <div>
          <h1 class="text-2xl font-bold tracking-tight">Crear Nicho</h1>
          <p class="text-muted-foreground text-sm mt-1">
            Define un nuevo nicho de contenido para PublishSparks
          </p>
        </div>
        <Button variant="ghost" size="sm" @click="goBack">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Volver
        </Button>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg mb-6">
      <div class="flex items-center justify-between">
        <p>{{ error }}</p>
        <Button variant="ghost" size="sm" @click="clearError">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      </div>
    </div>

    <form @submit.prevent="handleSubmit">
      <Card>
        <CardContent class="pt-6">
          <Tabs default-value="basico" class="w-full">
            <TabsList class="grid w-full grid-cols-2">
              <TabsTrigger value="basico">Información Básica</TabsTrigger>
              <TabsTrigger value="ia">Configuración de IA</TabsTrigger>
            </TabsList>

            <!-- Tab: Información Básica -->
            <TabsContent value="basico" class="space-y-4 mt-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="name">Nombre *</Label>
                  <Input
                    id="name"
                    v-model="formData.name"
                    placeholder="Ej: Chistes"
                    @blur="generateSlug"
                    required
                  />
                </div>
                <div class="space-y-2">
                  <Label for="slug">Slug *</Label>
                  <Input
                    id="slug"
                    v-model="formData.slug"
                    placeholder="Ej: chistes"
                    pattern="^[a-z0-9-]+$"
                    required
                  />
                  <p class="text-xs text-muted-foreground">Solo minúsculas, números y guiones</p>
                </div>
              </div>

              <div class="space-y-2">
                <Label for="description">Descripción *</Label>
                <Textarea
                  id="description"
                  v-model="formData.description"
                  placeholder="Descripción corta del nicho (ej: Humor cotidiano y situaciones graciosas)"
                  rows="10"
                  required
                />
              </div>

              <div class="grid grid-cols-3 gap-4">
                <div class="space-y-2">
                  <Label for="icon">Icono</Label>
                  <select
                    id="icon"
                    v-model="formData.icon"
                    class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option v-for="icon in availableIcons" :key="icon.value" :value="icon.value">
                      {{ icon.label }}
                    </option>
                  </select>
                </div>
                <div class="space-y-2">
                  <Label for="color">Color</Label>
                  <div class="flex gap-2">
                    <Input
                      id="color"
                      v-model="formData.color"
                      type="color"
                      class="w-16 h-10 p-1 cursor-pointer"
                    />
                    <select
                      v-model="formData.color"
                      class="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option v-for="color in availableColors" :key="color.value" :value="color.value">
                        {{ color.label }}
                      </option>
                    </select>
                  </div>
                </div>
                <div class="space-y-2">
                  <Label for="sortOrder">Orden</Label>
                  <Input
                    id="sortOrder"
                    v-model.number="formData.sortOrder"
                    type="number"
                    min="0"
                  />
                </div>
              </div>

              <div class="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  :checked="formData.isActive"
                  @update:checked="formData.isActive = $event"
                />
                <Label for="isActive">Nicho activo</Label>
              </div>
            </TabsContent>

            <!-- Tab: Configuración de IA -->
            <TabsContent value="ia" class="space-y-4 mt-6">
              <div class="space-y-2">
                <Label for="promptTemplate">Prompt Template *</Label>
                <Textarea
                  id="promptTemplate"
                  v-model="formData.promptTemplate"
                  placeholder="Instrucciones para la IA sobre cómo generar contenido para este nicho..."
                  rows="10"
                  required
                />
                <p class="text-xs text-muted-foreground">
                  Define las reglas y estilo que la IA debe seguir al generar contenido
                </p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="toneKeywords">Palabras clave del tono</Label>
                  <TagInput
                    v-model="toneKeywordsTags"
                    placeholder="Escribe y presiona Enter..."
                  />
                  <p class="text-xs text-muted-foreground">Presiona Enter o coma para agregar</p>
                </div>
                <div class="space-y-2">
                  <Label for="forbiddenPhrases">Frases prohibidas</Label>
                  <TagInput
                    v-model="forbiddenPhrasesTags"
                    placeholder="Escribe y presiona Enter..."
                  />
                  <p class="text-xs text-muted-foreground">Presiona Enter o coma para agregar</p>
                </div>
              </div>

              <div class="space-y-2">
                <Label for="exampleContent">Ejemplo de contenido</Label>
                <Textarea
                  id="exampleContent"
                  v-model="formData.exampleContent"
                  placeholder="Hook: 'Esto le pasa a todo el mundo...'&#10;Script: ¿Alguna vez has dicho 'ya voy' y te quedaste en el sofá?&#10;CTA: Comenta si te ha pasado"
                  rows="10"
                />
                <p class="text-xs text-muted-foreground">Ejemplo para few-shot learning</p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label for="maxHookLength">Longitud máx. hook</Label>
                  <Input
                    id="maxHookLength"
                    v-model.number="formData.maxHookLength"
                    type="number"
                    min="50"
                    max="200"
                  />
                  <p class="text-xs text-muted-foreground">Caracteres (50-200)</p>
                </div>
                <div class="space-y-2">
                  <Label for="maxScriptLength">Longitud máx. script</Label>
                  <Input
                    id="maxScriptLength"
                    v-model.number="formData.maxScriptLength"
                    type="number"
                    min="100"
                    max="1000"
                  />
                  <p class="text-xs text-muted-foreground">Caracteres (100-1000)</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <!-- Botones de acción -->
          <div class="flex justify-end gap-4 mt-6 pt-6 border-t">
            <Button type="button" variant="outline" @click="handleCancel" :disabled="loading">
              Cancelar
            </Button>
            <Button type="submit" :disabled="loading">
              {{ loading ? 'Creando...' : 'Crear Nicho' }}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  </div>
</template>

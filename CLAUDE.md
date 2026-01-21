# CLAUDE.md - Admin Dashboard Nuxt 3.20

Este archivo define las reglas, patrones y convenciones que Claude debe seguir al trabajar con este proyecto admin Nuxt 3.20.

## Comandos de Desarrollo

```bash
pnpm install        # Instalar dependencias
pnpm run dev        # Servidor dev (localhost:3002)
pnpm run build      # Build de produccion
pnpm run test       # Tests con Vitest
pnpm run test:ui    # Tests con UI de Vitest
```

---

## Arquitectura del Proyecto

### Estructura de Carpetas

```
admin/
├── components/           # Componentes Vue reutilizables
│   ├── auth/            # Componentes de autenticacion
│   ├── common/          # Componentes comunes
│   ├── forms/           # Componentes de formularios
│   ├── layout/          # Header, Sidebar, Footer
│   ├── shared/          # DataTable, DynamicForm (componentes avanzados)
│   └── ui/              # shadcn-vue (30+ componentes)
├── composables/         # Composables reutilizables
│   ├── api/            # useFetch (HTTP client)
│   ├── crud/           # useCrud (operaciones CRUD genericas)
│   └── useLayout.ts    # Gestion de layouts
├── modules/            # Modulos por dominio (NO confundir con Nuxt modules)
│   ├── _shared/        # Codigo compartido
│   ├── auth/           # Tipos y composables de auth
│   ├── users/          # Gestion de usuarios
│   ├── niches/         # Gestion de nichos
│   ├── generations/    # Generaciones
│   └── ...             # Otros modulos
├── pages/              # File-based routing
│   ├── users/
│   │   ├── index.vue   # Lista
│   │   ├── create.vue  # Crear
│   │   └── [id].vue    # Editar
│   ├── login.vue
│   └── dashboard.vue
├── layouts/            # Layouts (default, empty, sidebar-vertical)
├── middleware/         # auth.ts, module-access.ts
├── plugins/            # auth.client.ts, api.client.ts
├── server/api/         # API proxy SSR
├── utils/              # Funciones utilitarias
├── lib/                # Librerias (cn, etc)
├── tests/              # Tests con Vitest
├── i18n/ y locales/    # Internacionalizacion (ES, EN)
└── app/module-config.ts # Configuracion de modulos
```

### Organizacion por Dominio

- **modules/**: Contiene la logica de negocio por dominio
  - Cada modulo tiene: `types/`, `composables/`, `components/` (opcional)
- **components/**: Componentes UI reutilizables
- **composables/**: Logica compartida global

---

## Convenciones de Naming

### Archivos y Carpetas

| Tipo | Convencion | Ejemplo |
|------|-----------|---------|
| Componentes Vue | PascalCase | `LoginForm.vue`, `DataTable.vue` |
| Pages | kebab-case | `login.vue`, `users/create.vue` |
| Layouts | kebab-case | `default.vue`, `sidebar-vertical.vue` |
| Composables | camelCase, prefijo "use" | `useAuth.ts`, `useFetch.ts`, `useCrud.ts` |
| Tipos/Interfaces | PascalCase | `User`, `LoginDto`, `ColumnDef` |
| Archivos de tipo | `types.ts` o `index.ts` | `modules/auth/types/index.ts` |

### Variables y Funciones

```typescript
// Estados reactivos - ref()
const email = ref('')
const isLoading = ref(false)
const selectedUser = ref<User | null>(null)
const users = ref<User[]>([])

// Computed
const isAuthenticated = computed(() => !!user.value)
const totalUsers = computed(() => users.value.length)
const filteredUsers = computed(() => { /* ... */ })

// Funciones - verbos descriptivos
const fetchUsers = async () => {}
const handleSubmit = (event: Event) => {}
const toggleActive = (id: string) => {}
const confirmDelete = (item: User) => {}
const openDialog = (item: User) => {}
const closeDialog = () => {}

// Props y emits tipados
const props = withDefaults(defineProps<DataTableProps>(), {
  loading: false,
  searchable: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'submit': [data: FormData]
}>()
```

---

## Patrones de Codigo

### Componentes Vue - OBLIGATORIO

**SIEMPRE usar `<script setup lang="ts">`** - Nunca Options API

```vue
<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { User } from '~/modules/users/types'

// Props tipados
const props = withDefaults(defineProps<{
  user?: User
  loading?: boolean
}>(), {
  loading: false,
})

// Emits tipados
const emit = defineEmits<{
  'submit': [data: User]
  'cancel': []
}>()

// Estado local
const email = ref('')
const isSubmitting = ref(false)

// Computed
const isValid = computed(() => email.value.length > 0)

// Metodos
const handleSubmit = async () => {
  isSubmitting.value = true
  try {
    emit('submit', { email: email.value })
  } finally {
    isSubmitting.value = false
  }
}

// Lifecycle
onMounted(() => {
  if (props.user) {
    email.value = props.user.email
  }
})
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <Input v-model="email" :disabled="loading" />
    <Button type="submit" :disabled="!isValid || isSubmitting">
      {{ isSubmitting ? 'Guardando...' : 'Guardar' }}
    </Button>
  </form>
</template>
```

### Componentes Genericos con TypeScript

```vue
<script setup lang="ts" generic="T extends Record<string, any>">
import type { ColumnDef } from './types'

const props = defineProps<{
  data: T[]
  columns: ColumnDef<T>[]
  loading?: boolean
}>()

const emit = defineEmits<{
  'row-click': [item: T]
  'delete': [item: T]
}>()
</script>
```

---

## Manejo de Estado

### Composables (NO Pinia)

El proyecto **NO usa Pinia**. El estado se maneja con composables y `useCookie()`.

**Patron de useAuth:**
```typescript
export const useAuth = () => {
  // Cookies para SSR compatibility
  const accessTokenCookie = useCookie<string | null>('auth-access-token', {
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
  })

  const userCookie = useCookie<User | null>('auth-user', {
    default: () => null,
  })

  // Computed reactivos
  const user = computed({
    get: () => userCookie.value,
    set: (val) => { userCookie.value = val }
  })

  const isAuthenticated = computed(() => !!userCookie.value && !!accessTokenCookie.value)
  const isAdmin = computed(() => userIsAdmin(userCookie.value))

  // Metodos
  const login = async (credentials: LoginDto): Promise<boolean> => {
    try {
      const response = await $fetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: credentials,
      })
      accessTokenCookie.value = response.data.accessToken
      userCookie.value = response.data.user
      return true
    } catch (e: any) {
      error.value = e.data?.error?.message || 'Error al iniciar sesion'
      return false
    }
  }

  return {
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    refreshAccessToken,
  }
}
```

### Composable CRUD Generico

```typescript
export function useCrud<T extends { id?: string | number }>(
  options: CrudOptions<T>
): CrudState<T> & CrudActions<T> {
  const { endpoint, initialData = [] } = options

  const items = ref<T[]>(initialData)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedItem = ref<T | null>(null)

  const fetchAll = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<T[]>(endpoint)
      items.value = response
    } catch (e: any) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  const create = async (data: Partial<T>): Promise<T | null> => {
    loading.value = true
    try {
      const response = await $fetch<T>(endpoint, {
        method: 'POST',
        body: data,
      })
      items.value.push(response)
      return response
    } finally {
      loading.value = false
    }
  }

  return { items, loading, error, fetchAll, create, update, delete: deleteItem }
}
```

---

## UI con shadcn-vue y Tailwind

### Componentes shadcn-vue Disponibles

Los componentes estan en `components/ui/` y se auto-importan:

```vue
<template>
  <!-- Botones -->
  <Button variant="default">Primary</Button>
  <Button variant="destructive">Delete</Button>
  <Button variant="outline">Cancel</Button>

  <!-- Formularios -->
  <Input v-model="email" placeholder="Email" />
  <Textarea v-model="message" />
  <Checkbox v-model:checked="accepted" />
  <Switch v-model:checked="enabled" />

  <!-- Cards -->
  <Card>
    <CardHeader>
      <CardTitle>Titulo</CardTitle>
      <CardDescription>Descripcion</CardDescription>
    </CardHeader>
    <CardContent>Contenido</CardContent>
    <CardFooter>Footer</CardFooter>
  </Card>

  <!-- Dialogs -->
  <Dialog v-model:open="isOpen">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Titulo</DialogTitle>
      </DialogHeader>
      <!-- contenido -->
    </DialogContent>
  </Dialog>

  <!-- Tables -->
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Columna</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="item in items" :key="item.id">
        <TableCell>{{ item.name }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
```

### Convenciones Tailwind CSS

```vue
<template>
  <!-- Estructura de pagina -->
  <div class="container mx-auto py-6 space-y-6">

    <!-- Header con titulo y acciones -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Titulo</h1>
        <p class="text-muted-foreground mt-1">Descripcion</p>
      </div>
      <div class="flex gap-2">
        <Button>Accion</Button>
      </div>
    </div>

    <!-- Tarjeta de filtros -->
    <div class="bg-card rounded-lg border p-4 space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input placeholder="Buscar..." />
        <Select>...</Select>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
      {{ error }}
    </div>

    <!-- Tabla -->
    <DataTable :data="items" :columns="columns" :loading="loading" />
  </div>
</template>
```

### Clases Comunes

```css
/* Espaciado */
space-y-4, space-x-2, gap-2, gap-4

/* Grid responsivo */
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3

/* Flexbox */
flex items-center justify-between
flex flex-col gap-4

/* Texto */
text-sm text-muted-foreground
text-3xl font-bold tracking-tight
text-destructive

/* Bordes y fondos */
border rounded-lg
bg-card, bg-background, bg-destructive/10

/* Estados */
hover:bg-muted
disabled:opacity-50
```

---

## Llamadas a API

### Uso de $fetch

```typescript
// GET simple
const users = await $fetch<User[]>('/api/users')

// POST con body
const newUser = await $fetch<User>('/api/users', {
  method: 'POST',
  body: { email, password, firstName },
})

// PUT
await $fetch(`/api/users/${id}`, {
  method: 'PUT',
  body: updatedData,
})

// DELETE
await $fetch(`/api/users/${id}`, { method: 'DELETE' })

// Con query params
const filtered = await $fetch('/api/users', {
  params: { page: 1, limit: 10, search: 'john' },
})

// Con headers
await $fetch('/api/users', {
  headers: { Authorization: `Bearer ${accessToken.value}` },
})
```

### Manejo de Errores con Retry

```typescript
const fetchWithAuth = async <T>(
  url: string,
  options = {},
  retryOnUnauthorized = true
): Promise<T> => {
  try {
    return await $fetch<T>(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken.value}`,
      },
    })
  } catch (e: any) {
    if (e.statusCode === 401 && retryOnUnauthorized) {
      const refreshed = await refreshAccessToken()
      if (refreshed) {
        return fetchWithAuth<T>(url, options, false) // Reintentar sin retry
      }
      await logout()
    }
    throw e
  }
}
```

### Formato de Respuesta del Backend

```typescript
// Exito
interface ApiResponse<T> {
  success: true
  data: T
  message: string
  timestamp: string
  path: string
}

// Error
interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: any
  }
}

// Uso
const response = await $fetch<ApiResponse<User[]>>('/api/users')
if (response.success) {
  users.value = response.data
}
```

---

## Validacion con Zod + vee-validate

```typescript
import { z } from 'zod'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'

// Schema de validacion
const validationSchema = z.object({
  email: z.string()
    .email('Email invalido')
    .min(1, 'Email es requerido'),
  password: z.string()
    .min(8, 'Minimo 8 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      'Debe contener mayuscula, minuscula, numero y caracter especial'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contrasenas no coinciden',
  path: ['confirmPassword'],
})

// En el componente
const { handleSubmit, values, errors, setFieldValue } = useForm({
  validationSchema: toTypedSchema(validationSchema),
  initialValues: {
    email: '',
    password: '',
    confirmPassword: '',
  },
})

const onSubmit = handleSubmit((formValues) => {
  // formValues esta tipado y validado
  emit('submit', formValues)
})
```

---

## Layouts y Paginas

### Definicion de Pagina

```vue
<script setup lang="ts">
// Middleware y layout
definePageMeta({
  middleware: ['auth', 'module-access'],
  layout: 'sidebar-vertical', // opcional
})

const router = useRouter()
const { users, loading, error, fetchUsers, deleteUser } = useUsers()

// Estado local
const searchQuery = ref('')
const showDeleteDialog = ref(false)

// Cargar datos
onMounted(async () => {
  await fetchUsers()
})

const handleSearch = async () => {
  await fetchUsers({ search: searchQuery.value })
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Contenido -->
  </div>
</template>
```

### Layouts Disponibles

- `default.vue` - Layout simple con sidebar
- `sidebar-vertical.vue` - Menu vertical colapsable
- `horizontal-menu.vue` - Menu horizontal
- `empty.vue` - Sin layout (login, error pages)

---

## Middleware

### auth.ts

```typescript
export default defineNuxtRouteMiddleware(async (to, from) => {
  if (import.meta.server) return

  const { isAuthenticated, accessToken } = useAuth()

  if (!isAuthenticated.value) {
    const storedToken = localStorage.getItem('auth-access-token')
    if (!storedToken) {
      return navigateTo('/login')
    }
  }
})
```

### module-access.ts

```typescript
export default defineNuxtRouteMiddleware((to, from) => {
  const { user } = useAuth()
  const { canAccessModule } = useModuleAccess()

  const moduleName = extractModuleName(to.path)

  if (!canAccessModule(moduleName, user.value?.roles)) {
    return navigateTo('/unauthorized')
  }
})
```

---

## Componentes Avanzados

### DataTable Generico

```vue
<DataTable
  :data="users"
  :columns="columns"
  :loading="loading"
  :pagination="{ page, pageSize, total }"
  searchable
  row-key="id"
  @update:pagination="handlePageChange"
  @update:sort="handleSort"
>
  <!-- Celda personalizada -->
  <template #cell-roles="{ row }">
    <div class="flex gap-1">
      <Badge v-for="role in row.roles" :key="role">
        {{ role }}
      </Badge>
    </div>
  </template>

  <!-- Acciones -->
  <template #cell-actions="{ row }">
    <Button variant="ghost" size="sm" @click="editUser(row)">
      Editar
    </Button>
  </template>
</DataTable>
```

### DynamicForm

```vue
<DynamicForm
  :fields="formFields"
  :validation-schema="validationSchema"
  :initial-values="user"
  :loading="loading"
  :columns="2"
  submit-text="Guardar"
  @submit="handleSubmit"
  @cancel="goBack"
/>
```

---

## Testing con Vitest

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'

describe('DataTable', () => {
  it('should render table with data', () => {
    const wrapper = mount(DataTable, {
      props: {
        data: [{ id: 1, name: 'John' }],
        columns: [{ key: 'name', label: 'Name' }],
      },
    })
    expect(wrapper.text()).toContain('John')
  })
})

describe('useCrud', () => {
  it('should initialize with empty items', () => {
    const { items, loading, error } = useCrud({
      endpoint: '/api/users',
    })

    expect(items.value).toEqual([])
    expect(loading.value).toBe(false)
    expect(error.value).toBeNull()
  })
})
```

---

## Sistema de Modulos

### Configuracion (app/module-config.ts)

```typescript
export const modules: ModuleConfig[] = [
  {
    name: 'users',
    enabled: true,
    route: '/users',
    icon: 'users',
    label: 'Usuarios',
    allowedRoles: ['admin', 'super_admin'],
  },
  {
    name: 'niches',
    enabled: true,
    route: '/niches',
    icon: 'layers',
    label: 'Nichos',
    allowedRoles: ['admin', 'super_admin'],
  },
]

export const getActiveModulesForRole = (userRoles: UserRole[]) => {
  return modules.filter(m => {
    if (!m.enabled) return false
    if (!m.allowedRoles) return true
    return userRoles.some(role => m.allowedRoles!.includes(role))
  })
}
```

---

## Checklist para Nuevas Funcionalidades

### Nuevo Modulo

1. [ ] Crear carpeta en `modules/{nombre}/`
2. [ ] Crear tipos en `modules/{nombre}/types/index.ts`
3. [ ] Crear composable en `modules/{nombre}/composables/use{Nombre}.ts`
4. [ ] Agregar configuracion en `app/module-config.ts`
5. [ ] Crear paginas en `pages/{nombre}/`
   - [ ] `index.vue` - Lista
   - [ ] `create.vue` - Crear
   - [ ] `[id].vue` - Editar
6. [ ] Agregar middleware si es necesario
7. [ ] Agregar al sidebar en layout

### Nuevo Componente

1. [ ] Crear en `components/` con PascalCase
2. [ ] Usar `<script setup lang="ts">`
3. [ ] Tipar props y emits
4. [ ] Documentar uso con ejemplos
5. [ ] Crear test si es componente complejo

### Nueva Pagina CRUD

```vue
<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'module-access'],
})

// 1. Composables
const router = useRouter()
const { items, loading, error, fetchAll, create, update, deleteItem } = use{Modulo}()
const toast = useToast()

// 2. Estado local
const searchQuery = ref('')
const showDialog = ref(false)
const selectedItem = ref(null)

// 3. Columnas de tabla
const columns = [
  { key: 'name', label: 'Nombre', sortable: true },
  { key: 'createdAt', label: 'Creado', sortable: true },
  { key: 'actions', label: 'Acciones' },
]

// 4. Cargar datos
onMounted(() => fetchAll())

// 5. Handlers
const handleCreate = () => router.push('/{modulo}/create')
const handleEdit = (item) => router.push(`/{modulo}/${item.id}`)
const handleDelete = async (item) => {
  await deleteItem(item.id)
  toast.success('Eliminado correctamente')
}
</script>

<template>
  <div class="container mx-auto py-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold">Titulo</h1>
      <Button @click="handleCreate">Nuevo</Button>
    </div>

    <!-- Filtros -->
    <Card>
      <CardContent class="pt-6">
        <Input v-model="searchQuery" placeholder="Buscar..." />
      </CardContent>
    </Card>

    <!-- Error -->
    <Alert v-if="error" variant="destructive">{{ error }}</Alert>

    <!-- Tabla -->
    <DataTable :data="items" :columns="columns" :loading="loading">
      <template #cell-actions="{ row }">
        <Button variant="ghost" @click="handleEdit(row)">Editar</Button>
        <Button variant="ghost" @click="handleDelete(row)">Eliminar</Button>
      </template>
    </DataTable>
  </div>
</template>
```

---

## Do's and Don'ts

### Do's (Buenas Practicas)

- **Siempre** usar `<script setup lang="ts">` en componentes
- **Siempre** tipar props y emits con interfaces TypeScript
- **Siempre** usar composables para logica de negocio reutilizable
- **Siempre** usar `useCookie()` para tokens (SSR-compatible)
- **Siempre** manejar estados de loading y error en operaciones async
- **Siempre** usar `readonly()` al exponer estado desde composables
- **Siempre** validar formularios con Zod antes de enviar
- **Siempre** usar componentes shadcn-vue para UI consistente
- **Siempre** usar CSS variables de Tailwind para colores
- **Siempre** definir `definePageMeta()` con middleware en paginas protegidas
- **Siempre** tipar respuestas de API con interfaces
- **Siempre** usar `navigateTo()` para navegacion programatica

### Don'ts (Malas Practicas)

- **NUNCA** usar Options API (solo Composition API con script setup)
- **NUNCA** usar Pinia (usar composables con useState/useCookie)
- **NUNCA** hacer llamadas API directas desde componentes (usar composables)
- **NUNCA** mutar props directamente (usar emit)
- **NUNCA** usar `v-if` y `v-for` en el mismo elemento
- **NUNCA** hardcodear colores (usar CSS variables de Tailwind)
- **NUNCA** ignorar errores en operaciones async
- **NUNCA** exponer tokens en localStorage (usar cookies HTTP-only)
- **NUNCA** usar `console.log` en produccion (usar `console.info/warn/error`)
- **NUNCA** commitear archivos `.env` al repositorio
- **NUNCA** crear componentes sin tipar props

---

## Variables de Entorno

```bash
# Backend API URL
NUXT_PUBLIC_API_URL=http://localhost:3001/api

# Application name
NUXT_PUBLIC_APP_NAME=EchoMedDx Admin

# Server port
PORT=3002
```

Ver archivo `.env.example` para la configuracion completa.

---

## Git Workflow - OBLIGATORIO

**ANTES de ejecutar cualquier comando git, SIEMPRE seguir este flujo:**

### Flujo para subir cambios

```bash
# 1. Verificar estado
git status

# 2. Agregar cambios (incluye archivos nuevos)
git add .

# 3. Commit con mensaje descriptivo
git commit -m "feat(admin): descripcion del cambio"

# 4. Actualizar rama dev local
git fetch origin dev:dev

# 5. Rebase sobre dev
git rebase dev

# 6. Push seguro (NUNCA usar --force, siempre --force-with-lease)
git push --force-with-lease
```

### Formato de commits

```
tipo(alcance): descripcion corta

Tipos:
- feat: Nueva funcionalidad
- fix: Correccion de bug
- refactor: Refactorizacion sin cambio de funcionalidad
- docs: Documentacion
- test: Tests
- chore: Tareas de mantenimiento

Alcances para admin:
- admin: Cambios generales
- users: Modulo de usuarios
- niches: Modulo de nichos
- ui: Componentes UI
- auth: Autenticacion
```

### Reglas obligatorias

- **NUNCA** subir cambios sin que el usuario lo pida explicitamente
- **NUNCA** usar `git push --force` (siempre `--force-with-lease`)
- **NUNCA** hacer push sin rebase sobre `dev`
- **NUNCA** commitear archivos `.env`, `node_modules/`, `.nuxt/`, `.output/`
- **SIEMPRE** esperar que el usuario pruebe los cambios antes de commit
- **SIEMPRE** usar mensajes de commit descriptivos en ingles
- La rama principal de desarrollo es `dev`, no `main`

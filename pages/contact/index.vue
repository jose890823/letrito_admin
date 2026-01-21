<script setup lang="ts">
import { useContact } from '~/modules/contact/composables/useContact'
import type { ContactMessage, ContactMessageStatus } from '~/modules/contact/types'
import { STATUS_LABELS, STATUS_COLORS } from '~/modules/contact/types'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  MailIcon,
  InboxIcon,
  MailCheckIcon,
  ArchiveIcon,
  RefreshCwIcon,
  Loader2Icon,
  EyeIcon,
  Trash2Icon,
  SendIcon,
  ClockIcon,
} from 'lucide-vue-next'

definePageMeta({
  middleware: ['auth', 'module-access'],
})

const {
  messages,
  stats,
  pagination,
  loading,
  error,
  clearError,
  fetchMessages,
  fetchStats,
  updateStatus,
  replyMessage,
  deleteMessage,
} = useContact()

// Filtro de estado
const statusFilter = ref<ContactMessageStatus | 'all'>('all')

// Modal de detalle
const showDetailModal = ref(false)
const selectedMessage = ref<ContactMessage | null>(null)

// Modal de respuesta
const showReplyModal = ref(false)
const replyText = ref('')
const sendingReply = ref(false)

// Modal de eliminación
const showDeleteModal = ref(false)
const messageToDelete = ref<ContactMessage | null>(null)

// Cargar datos iniciales
onMounted(async () => {
  await Promise.all([fetchMessages(), fetchStats()])
})

// Aplicar filtro
const applyFilter = async () => {
  const status = statusFilter.value === 'all' ? undefined : statusFilter.value
  await fetchMessages(1, status)
}

// Cambiar página
const changePage = async (page: number) => {
  const status = statusFilter.value === 'all' ? undefined : statusFilter.value
  await fetchMessages(page, status)
}

// Ver detalle
const viewDetail = (message: ContactMessage) => {
  selectedMessage.value = message
  showDetailModal.value = true

  // Marcar como leído si está pendiente
  if (message.status === 'pending') {
    updateStatus(message.id, 'read')
  }
}

// Abrir modal de respuesta
const openReplyModal = (message: ContactMessage) => {
  selectedMessage.value = message
  replyText.value = ''
  showReplyModal.value = true
}

// Enviar respuesta
const sendReply = async () => {
  if (!selectedMessage.value || !replyText.value.trim()) return

  sendingReply.value = true
  const success = await replyMessage(selectedMessage.value.id, replyText.value.trim())

  if (success) {
    showReplyModal.value = false
    showDetailModal.value = false
  }
  sendingReply.value = false
}

// Abrir modal de eliminar
const openDeleteModal = (message: ContactMessage) => {
  messageToDelete.value = message
  showDeleteModal.value = true
}

// Confirmar eliminación
const confirmDelete = async () => {
  if (!messageToDelete.value) return

  const success = await deleteMessage(messageToDelete.value.id)
  if (success) {
    showDeleteModal.value = false
    showDetailModal.value = false
  }
}

// Cambiar estado
const changeStatus = async (id: string, status: ContactMessageStatus) => {
  await updateStatus(id, status)
}

// Formatear fecha
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Formatear fecha relativa
const formatRelativeDate = (date: string) => {
  const now = new Date()
  const d = new Date(date)
  const diff = now.getTime() - d.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (hours < 1) return 'Hace menos de 1 hora'
  if (hours < 24) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`
  if (days < 7) return `Hace ${days} dia${days > 1 ? 's' : ''}`
  return formatDate(date)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Mensajes de Contacto</h1>
        <p class="text-muted-foreground">
          Gestiona los mensajes recibidos desde el formulario de contacto
        </p>
      </div>
      <Button variant="outline" @click="fetchMessages(); fetchStats()">
        <RefreshCwIcon class="h-4 w-4 mr-2" />
        Actualizar
      </Button>
    </div>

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

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total</CardTitle>
          <MailIcon class="h-4 w-4 text-indigo-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.total || 0 }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Pendientes</CardTitle>
          <InboxIcon class="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-yellow-600">{{ stats?.pending || 0 }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Leidos</CardTitle>
          <EyeIcon class="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-blue-600">{{ stats?.read || 0 }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Respondidos</CardTitle>
          <MailCheckIcon class="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ stats?.replied || 0 }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Hoy</CardTitle>
          <ClockIcon class="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-purple-600">{{ stats?.todayCount || 0 }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="space-y-2">
            <Label>Estado</Label>
            <Select v-model="statusFilter" @update:model-value="applyFilter">
              <SelectTrigger class="w-[180px]">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendientes</SelectItem>
                <SelectItem value="read">Leidos</SelectItem>
                <SelectItem value="replied">Respondidos</SelectItem>
                <SelectItem value="archived">Archivados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Messages Table -->
    <Card>
      <CardContent class="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>De</TableHead>
              <TableHead>Asunto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead class="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="loading">
              <TableCell colspan="5" class="text-center py-8">
                <Loader2Icon class="h-6 w-6 animate-spin mx-auto" />
                <p class="text-sm text-muted-foreground mt-2">Cargando...</p>
              </TableCell>
            </TableRow>
            <TableRow v-else-if="messages.length === 0">
              <TableCell colspan="5" class="text-center py-8">
                <MailIcon class="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p class="text-muted-foreground">No hay mensajes</p>
              </TableCell>
            </TableRow>
            <TableRow
              v-else
              v-for="message in messages"
              :key="message.id"
              :class="{ 'bg-yellow-50/50': message.status === 'pending' }"
            >
              <TableCell class="whitespace-nowrap">
                <div>
                  <p class="font-medium">{{ formatRelativeDate(message.createdAt) }}</p>
                  <p class="text-xs text-muted-foreground">{{ formatDate(message.createdAt) }}</p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p class="font-medium">{{ message.name }}</p>
                  <p class="text-sm text-muted-foreground">{{ message.email }}</p>
                </div>
              </TableCell>
              <TableCell>
                <p class="max-w-[300px] truncate">{{ message.subject }}</p>
              </TableCell>
              <TableCell>
                <Badge :class="STATUS_COLORS[message.status]">
                  {{ STATUS_LABELS[message.status] }}
                </Badge>
              </TableCell>
              <TableCell class="text-right">
                <div class="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" @click="viewDetail(message)" title="Ver detalle">
                    <EyeIcon class="h-4 w-4" />
                  </Button>
                  <Button
                    v-if="message.status !== 'replied'"
                    variant="ghost"
                    size="icon"
                    @click="openReplyModal(message)"
                    title="Responder"
                  >
                    <SendIcon class="h-4 w-4 text-green-600" />
                  </Button>
                  <Button
                    v-if="message.status !== 'archived'"
                    variant="ghost"
                    size="icon"
                    @click="changeStatus(message.id, 'archived')"
                    title="Archivar"
                  >
                    <ArchiveIcon class="h-4 w-4 text-gray-600" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="openDeleteModal(message)" title="Eliminar">
                    <Trash2Icon class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- Pagination -->
        <div
          v-if="pagination.totalPages > 1"
          class="flex items-center justify-between mt-4"
        >
          <p class="text-sm text-muted-foreground">
            Mostrando {{ (pagination.page - 1) * pagination.limit + 1 }} -
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} de
            {{ pagination.total }}
          </p>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="changePage(pagination.page - 1)"
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page >= pagination.totalPages"
              @click="changePage(pagination.page + 1)"
            >
              Siguiente
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Detail Modal -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalle del Mensaje</DialogTitle>
          <DialogDescription>
            Mensaje de {{ selectedMessage?.name }}
          </DialogDescription>
        </DialogHeader>

        <div v-if="selectedMessage" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="text-muted-foreground">Fecha</Label>
              <p class="font-medium">{{ formatDate(selectedMessage.createdAt) }}</p>
            </div>
            <div>
              <Label class="text-muted-foreground">Estado</Label>
              <Badge :class="STATUS_COLORS[selectedMessage.status]" class="mt-1">
                {{ STATUS_LABELS[selectedMessage.status] }}
              </Badge>
            </div>
          </div>

          <div>
            <Label class="text-muted-foreground">De</Label>
            <p class="font-medium">{{ selectedMessage.name }}</p>
            <p class="text-sm text-muted-foreground">{{ selectedMessage.email }}</p>
          </div>

          <div>
            <Label class="text-muted-foreground">Asunto</Label>
            <p class="font-medium">{{ selectedMessage.subject }}</p>
          </div>

          <div>
            <Label class="text-muted-foreground">Mensaje</Label>
            <div class="mt-2 p-4 bg-muted rounded-lg whitespace-pre-wrap">
              {{ selectedMessage.message }}
            </div>
          </div>

          <div v-if="selectedMessage.adminReply">
            <Label class="text-muted-foreground">Tu respuesta</Label>
            <div class="mt-2 p-4 bg-green-50 border border-green-200 rounded-lg whitespace-pre-wrap">
              {{ selectedMessage.adminReply }}
            </div>
            <p class="text-xs text-muted-foreground mt-1">
              Respondido el {{ formatDate(selectedMessage.repliedAt!) }}
            </p>
          </div>

          <div v-if="selectedMessage.user" class="border-t pt-4">
            <Label class="text-muted-foreground">Usuario registrado</Label>
            <p class="text-sm">
              {{ selectedMessage.user.firstName }} {{ selectedMessage.user.lastName }}
              ({{ selectedMessage.user.email }})
            </p>
          </div>

          <div v-if="selectedMessage.ipAddress" class="text-xs text-muted-foreground">
            IP: {{ selectedMessage.ipAddress }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">Cerrar</Button>
          <Button
            v-if="selectedMessage && selectedMessage.status !== 'replied'"
            @click="openReplyModal(selectedMessage!)"
          >
            <SendIcon class="h-4 w-4 mr-2" />
            Responder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Reply Modal -->
    <Dialog v-model:open="showReplyModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Responder Mensaje</DialogTitle>
          <DialogDescription>
            Responder a {{ selectedMessage?.name }} ({{ selectedMessage?.email }})
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4">
          <div>
            <Label>Asunto original</Label>
            <p class="text-sm text-muted-foreground">{{ selectedMessage?.subject }}</p>
          </div>

          <div>
            <Label for="reply">Tu respuesta</Label>
            <Textarea
              id="reply"
              v-model="replyText"
              placeholder="Escribe tu respuesta aqui..."
              rows="6"
              class="mt-2"
            />
            <p class="text-xs text-muted-foreground mt-1">
              El usuario recibira esta respuesta por email.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showReplyModal = false" :disabled="sendingReply">
            Cancelar
          </Button>
          <Button @click="sendReply" :disabled="sendingReply || !replyText.trim()">
            <Loader2Icon v-if="sendingReply" class="h-4 w-4 mr-2 animate-spin" />
            <SendIcon v-else class="h-4 w-4 mr-2" />
            Enviar respuesta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation Modal -->
    <Dialog v-model:open="showDeleteModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar Mensaje</DialogTitle>
          <DialogDescription>
            ¿Estas seguro de eliminar este mensaje de {{ messageToDelete?.name }}? Esta accion no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteModal = false">Cancelar</Button>
          <Button variant="destructive" @click="confirmDelete" :disabled="loading">
            <Loader2Icon v-if="loading" class="h-4 w-4 mr-2 animate-spin" />
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

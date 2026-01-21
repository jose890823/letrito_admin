<template>
  <SidebarProvider class="relative">
    <!-- Background with gradient blobs for glassmorphism effect -->
    <div class="fixed inset-0 -z-10 overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div class="absolute -top-20 -right-20 w-[500px] h-[500px] bg-blue-500/30 dark:bg-blue-500/20 rounded-full blur-3xl"></div>
      <div class="absolute top-1/4 -left-32 w-[400px] h-[400px] bg-violet-500/25 dark:bg-violet-500/15 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 right-1/3 w-[600px] h-[600px] bg-cyan-400/25 dark:bg-cyan-400/15 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-32 left-1/4 w-[450px] h-[450px] bg-pink-400/20 dark:bg-pink-400/10 rounded-full blur-3xl"></div>
    </div>
    <AppSidebar />
    <SidebarInset class="bg-transparent">
      <!-- Header con breadcrumb y trigger -->
      <header class="flex h-16 shrink-0 items-center gap-2 border-b border-white/20 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
        <div class="flex items-center gap-2 px-4 w-full">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 h-4" />

          <!-- Breadcrumb -->
          <Breadcrumb class="flex-1">
            <BreadcrumbList>
              <BreadcrumbItem class="hidden md:block">
                <BreadcrumbLink href="/">
                  Inicio
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator v-if="breadcrumbs.length > 0" class="hidden md:block" />
              <BreadcrumbItem v-for="(crumb, index) in breadcrumbs" :key="index">
                <BreadcrumbLink v-if="index < breadcrumbs.length - 1" :href="crumb.href">
                  {{ crumb.label }}
                </BreadcrumbLink>
                <BreadcrumbPage v-else>
                  {{ crumb.label }}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <!-- Controles del header -->
          <div class="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <LayoutSelector />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <!-- Contenido principal -->
      <main class="flex flex-1 flex-col p-4">
        <slot />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>

<script setup lang="ts">
import AppSidebar from '~/components/layout/AppSidebar.vue'
import LanguageSwitcher from '~/components/layout/LanguageSwitcher.vue'
import ThemeToggle from '~/components/layout/ThemeToggle.vue'
import LayoutSelector from '~/components/layout/LayoutSelector.vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '~/components/ui/breadcrumb'
import { Separator } from '~/components/ui/separator'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '~/components/ui/sidebar'

/**
 * Layout con sidebar vertical colapsable
 * Similar a los dashboards modernos con menú lateral
 */

const route = useRoute()

// Generar breadcrumbs dinámicamente desde la ruta
const breadcrumbs = computed(() => {
  const paths = route.path.split('/').filter(Boolean)
  const crumbs: Array<{ label: string; href: string }> = []

  let currentPath = ''
  paths.forEach((path, index) => {
    currentPath += `/${path}`
    crumbs.push({
      label: path.charAt(0).toUpperCase() + path.slice(1),
      href: currentPath
    })
  })

  return crumbs
})
</script>

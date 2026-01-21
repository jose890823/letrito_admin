<script setup lang="ts">
// Redirigir al dashboard
definePageMeta({
  middleware: ['auth'],
})

onMounted(() => {
  navigateTo('/dashboard')
})
</script>

<template>
  <div class="flex items-center justify-center py-12">
    <div class="text-center">
      <p class="text-muted-foreground">Redirigiendo al dashboard...</p>
    </div>
  </div>
</template>

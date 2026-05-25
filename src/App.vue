<script setup lang="ts">
import { onMounted } from 'vue'
import { Toaster } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'

const auth = useAuthStore()
const ui = useUIStore()

onMounted(async () => {
  await auth.init()
})
</script>

<template>
  <router-view />
  <Toaster
    position="top-right"
    :theme="ui.theme === 'dark' || (ui.theme === 'system' && ui.prefersDark) ? 'dark' : 'light'"
    rich-colors
    close-button
    :toast-options="{ duration: 4000 }"
  />
</template>

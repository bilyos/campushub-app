import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useStorage, usePreferredDark } from '@vueuse/core'

export const useUIStore = defineStore('ui', () => {
  const sidebarCollapsed = useStorage('campushub.sidebar-collapsed', false)
  const sidebarMobileOpen = ref(false)
  const theme = useStorage<'light' | 'dark' | 'system'>('campushub.theme', 'system')
  const prefersDark = usePreferredDark()

  function applyTheme() {
    const dark = theme.value === 'dark' || (theme.value === 'system' && prefersDark.value)
    document.documentElement.classList.toggle('dark', dark)
  }

  watch([theme, prefersDark], applyTheme, { immediate: true })

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function openMobileSidebar() {
    sidebarMobileOpen.value = true
  }

  function closeMobileSidebar() {
    sidebarMobileOpen.value = false
  }

  return {
    sidebarCollapsed,
    sidebarMobileOpen,
    theme,
    prefersDark,
    toggleTheme,
    toggleSidebar,
    openMobileSidebar,
    closeMobileSidebar,
  }
})

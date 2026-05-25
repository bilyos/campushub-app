<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarRange,
  CalendarX2,
  Wallet,
  Megaphone,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-vue-next'

const ui = useUIStore()
const auth = useAuthStore()
const route = useRoute()

const nav = computed(() => [
  { label: 'Tableau de bord', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Étudiants', to: '/students', icon: Users },
  { label: 'Notes & Bulletins', to: '/grades', icon: GraduationCap },
  { label: 'Absences', to: '/absences', icon: CalendarX2 },
  { label: 'Emploi du temps', to: '/schedules', icon: CalendarRange },
  { label: 'Paiements', to: '/payments', icon: Wallet, roles: ['super_admin', 'administration', 'accountant', 'student'] },
  { label: 'Annonces', to: '/announcements', icon: Megaphone },
])

const bottomNav = [{ label: 'Paramètres', to: '/settings', icon: Settings }]

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

function visible(item: { roles?: string[] }) {
  if (!item.roles) return true
  return item.roles.includes(auth.role || '')
}
</script>

<template>
  <aside
    :class="
      cn(
        'sticky top-0 z-30 hidden h-screen shrink-0 border-r border-border/60 bg-card/60 backdrop-blur-xl transition-[width] duration-300 lg:flex lg:flex-col',
        ui.sidebarCollapsed ? 'w-[76px]' : 'w-64'
      )
    "
  >
    <!-- Brand -->
    <div class="flex h-16 items-center gap-3 border-b border-border/60 px-4">
      <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-glow">
        <GraduationCap class="h-5 w-5" />
      </div>
      <div v-if="!ui.sidebarCollapsed" class="overflow-hidden">
        <p class="font-display text-base font-bold leading-tight tracking-tight">CampusHub</p>
        <p class="text-[10px] uppercase tracking-wider text-muted-foreground">University ERP</p>
      </div>
    </div>

    <!-- Nav -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <template v-for="item in nav" :key="item.to">
        <RouterLink
          v-if="visible(item)"
          :to="item.to"
          :class="
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive(item.to)
                ? 'bg-primary text-primary-foreground shadow-glow'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              ui.sidebarCollapsed && 'justify-center'
            )
          "
          :title="ui.sidebarCollapsed ? item.label : undefined"
        >
          <component :is="item.icon" class="h-5 w-5 shrink-0" />
          <span v-if="!ui.sidebarCollapsed" class="truncate">{{ item.label }}</span>
        </RouterLink>
      </template>
    </nav>

    <!-- Bottom -->
    <div class="space-y-1 border-t border-border/60 px-3 py-4">
      <RouterLink
        v-for="item in bottomNav"
        :key="item.to"
        :to="item.to"
        :class="
          cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
            isActive(item.to)
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
            ui.sidebarCollapsed && 'justify-center'
          )
        "
      >
        <component :is="item.icon" class="h-5 w-5 shrink-0" />
        <span v-if="!ui.sidebarCollapsed" class="truncate">{{ item.label }}</span>
      </RouterLink>

      <button
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        :class="ui.sidebarCollapsed && 'justify-center'"
        @click="ui.toggleSidebar"
        :title="ui.sidebarCollapsed ? 'Étendre' : 'Réduire'"
      >
        <ChevronsRight v-if="ui.sidebarCollapsed" class="h-5 w-5" />
        <ChevronsLeft v-else class="h-5 w-5" />
        <span v-if="!ui.sidebarCollapsed">Réduire</span>
      </button>
    </div>
  </aside>
</template>

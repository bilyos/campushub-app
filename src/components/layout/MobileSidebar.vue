<script setup lang="ts">
import { watch } from 'vue'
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
  X,
} from 'lucide-vue-next'

const ui = useUIStore()
const auth = useAuthStore()
const route = useRoute()

watch(() => route.fullPath, () => ui.closeMobileSidebar())

const nav = [
  { label: 'Tableau de bord', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Étudiants', to: '/students', icon: Users },
  { label: 'Notes & Bulletins', to: '/grades', icon: GraduationCap },
  { label: 'Absences', to: '/absences', icon: CalendarX2 },
  { label: 'Emploi du temps', to: '/schedules', icon: CalendarRange },
  { label: 'Paiements', to: '/payments', icon: Wallet },
  { label: 'Annonces', to: '/announcements', icon: Megaphone },
  { label: 'Paramètres', to: '/settings', icon: Settings },
]
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="ui.sidebarMobileOpen"
        class="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
        @click="ui.closeMobileSidebar"
      />
    </Transition>

    <Transition
      enter-active-class="transition duration-250"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-200"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="ui.sidebarMobileOpen"
        class="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/60 bg-card lg:hidden"
      >
        <div class="flex h-16 items-center justify-between border-b border-border/60 px-4">
          <div class="flex items-center gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white">
              <GraduationCap class="h-5 w-5" />
            </div>
            <p class="font-display text-base font-bold">CampusHub</p>
          </div>
          <button class="rounded-lg p-2 text-muted-foreground hover:bg-accent" @click="ui.closeMobileSidebar">
            <X class="h-5 w-5" />
          </button>
        </div>
        <nav class="flex-1 space-y-1 overflow-y-auto p-3">
          <RouterLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            :class="
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                route.path.startsWith(item.to)
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )
            "
          >
            <component :is="item.icon" class="h-5 w-5" />
            {{ item.label }}
          </RouterLink>
        </nav>
        <div class="border-t border-border/60 p-3">
          <p class="text-xs text-muted-foreground">Connecté en tant que</p>
          <p class="truncate text-sm font-semibold">{{ auth.profile?.full_name }}</p>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

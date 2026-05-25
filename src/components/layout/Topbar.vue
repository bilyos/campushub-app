<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { Bell, Search, Sun, Moon, Menu } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import Avatar from '@/components/ui/Avatar.vue'
import Button from '@/components/ui/Button.vue'
import DropdownMenu from '@/components/ui/DropdownMenu.vue'
import DropdownItem from '@/components/ui/DropdownItem.vue'
import { useRouter } from 'vue-router'
import { listNotifications } from '@/api/notifications'
import { fromNow } from '@/lib/utils'

const auth = useAuthStore()
const ui = useUIStore()
const router = useRouter()

const search = ref('')

const { data: notifs } = useQuery({
  queryKey: computed(() => ['notifications', auth.profile?.id]),
  queryFn: () => listNotifications(auth.profile?.id ?? ''),
  enabled: computed(() => !!auth.profile?.id),
})

const unread = computed(() => (notifs.value ?? []).filter((n) => !n.read).length)

async function handleSignOut() {
  await auth.signOut()
  router.push('/auth/login')
}
</script>

<template>
  <header class="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
    <button
      class="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
      @click="ui.openMobileSidebar"
      aria-label="Menu"
    >
      <Menu class="h-5 w-5" />
    </button>

    <div class="relative hidden flex-1 md:flex md:max-w-md">
      <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        v-model="search"
        type="search"
        placeholder="Rechercher étudiants, cours, paiements..."
        class="h-10 w-full rounded-xl border border-input bg-muted/40 pl-10 pr-16 text-sm transition-colors placeholder:text-muted-foreground focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        @keydown.enter="search && router.push(`/students?q=${encodeURIComponent(search)}`)"
      />
      <kbd class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 select-none items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:flex">
        ⌘K
      </kbd>
    </div>

    <div class="ml-auto flex items-center gap-1.5">
      <Button variant="ghost" size="icon" @click="ui.toggleTheme" :title="ui.theme === 'dark' ? 'Mode clair' : 'Mode sombre'">
        <Sun v-if="ui.theme === 'dark'" class="h-4 w-4" />
        <Moon v-else class="h-4 w-4" />
      </Button>

      <DropdownMenu align="end" class="w-80">
        <template #trigger>
          <button class="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
            <Bell class="h-5 w-5" />
            <span
              v-if="unread > 0"
              class="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white"
            >
              {{ unread }}
            </span>
          </button>
        </template>

        <div class="border-b border-border/60 px-3 py-2">
          <p class="text-sm font-semibold">Notifications</p>
          <p class="text-xs text-muted-foreground">{{ unread }} non lue(s)</p>
        </div>
        <div class="max-h-80 overflow-y-auto p-1">
          <button
            v-for="n in notifs"
            :key="n.id"
            class="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
          >
            <span
              class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
              :class="n.read ? 'bg-transparent' : 'bg-primary'"
            />
            <div class="min-w-0">
              <p class="truncate text-sm font-medium">{{ n.title }}</p>
              <p class="line-clamp-2 text-xs text-muted-foreground">{{ n.body }}</p>
              <p class="mt-0.5 text-[11px] text-muted-foreground">{{ fromNow(n.created_at) }}</p>
            </div>
          </button>
          <p v-if="!notifs || notifs.length === 0" class="px-3 py-6 text-center text-xs text-muted-foreground">
            Aucune notification
          </p>
        </div>
      </DropdownMenu>

      <DropdownMenu align="end">
        <template #trigger>
          <button class="flex items-center gap-2 rounded-xl px-1 py-1 transition-colors hover:bg-accent">
            <Avatar :name="auth.profile?.full_name" :src="auth.profile?.avatar_url" size="sm" />
            <div class="hidden text-left sm:block">
              <p class="text-sm font-semibold leading-none">{{ auth.profile?.full_name }}</p>
              <p class="mt-0.5 text-xs capitalize text-muted-foreground">{{ auth.profile?.role?.replace('_', ' ') }}</p>
            </div>
          </button>
        </template>

        <DropdownItem variant="label">Mon compte</DropdownItem>
        <DropdownItem @select="router.push('/settings')">Profil & paramètres</DropdownItem>
        <DropdownItem @select="router.push('/settings')">Sécurité</DropdownItem>
        <DropdownItem variant="separator" />
        <DropdownItem variant="destructive" @select="handleSignOut">Se déconnecter</DropdownItem>
      </DropdownMenu>
    </div>
  </header>
</template>

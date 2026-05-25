<script setup lang="ts">
import { computed } from 'vue'
import { UserPlus, Wallet, GraduationCap, Megaphone, CalendarX2 } from 'lucide-vue-next'
import { fromNow } from '@/lib/utils'

interface Activity {
  id: string
  type: 'enrollment' | 'payment' | 'grade' | 'announcement' | 'absence'
  title: string
  description?: string
  at: string
}

const activities: Activity[] = [
  { id: 'a1', type: 'enrollment', title: 'Nouvelle inscription', description: 'Aïcha Diallo — L1 Informatique', at: new Date(Date.now() - 1000 * 60 * 8).toISOString() },
  { id: 'a2', type: 'payment', title: 'Paiement reçu', description: '450 000 XOF — Mamadou Sow', at: new Date(Date.now() - 1000 * 60 * 35).toISOString() },
  { id: 'a3', type: 'grade', title: 'Notes saisies', description: 'INF101 — Algorithmique (24 étudiants)', at: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: 'a4', type: 'announcement', title: 'Nouvelle annonce', description: 'Rentrée 2025-2026 — High priority', at: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
  { id: 'a5', type: 'absence', title: 'Absence enregistrée', description: 'Ibrahim Koné — INF201 (non justifiée)', at: new Date(Date.now() - 1000 * 60 * 360).toISOString() },
]

const iconFor = computed(() => ({
  enrollment: UserPlus,
  payment: Wallet,
  grade: GraduationCap,
  announcement: Megaphone,
  absence: CalendarX2,
}))

const tone = computed(() => ({
  enrollment: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  payment: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  grade: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  announcement: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  absence: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
}))
</script>

<template>
  <ul class="space-y-3">
    <li
      v-for="a in activities"
      :key="a.id"
      class="flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-muted/40"
    >
      <div :class="['flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', tone[a.type]]">
        <component :is="iconFor[a.type]" class="h-4 w-4" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-medium leading-snug">{{ a.title }}</p>
        <p v-if="a.description" class="truncate text-xs text-muted-foreground">{{ a.description }}</p>
      </div>
      <span class="shrink-0 text-xs text-muted-foreground">{{ fromNow(a.at) }}</span>
    </li>
  </ul>
</template>

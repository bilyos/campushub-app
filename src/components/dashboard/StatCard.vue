<script setup lang="ts">
import type { Component } from 'vue'
import { computed } from 'vue'
import { ArrowUpRight, ArrowDownRight } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<{
  label: string
  value: string | number
  delta?: number
  icon?: Component
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  hint?: string
}>()

const toneStyles = computed(() => {
  const map = {
    primary: 'from-primary-500 to-primary-700 text-white',
    success: 'from-emerald-500 to-emerald-700 text-white',
    warning: 'from-amber-500 to-amber-700 text-white',
    danger: 'from-rose-500 to-rose-700 text-white',
    info: 'from-sky-500 to-sky-700 text-white',
  }
  return map[props.tone || 'primary']
})

const positive = computed(() => (props.delta ?? 0) >= 0)
</script>

<template>
  <div class="card-premium relative overflow-hidden p-5">
    <div class="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br opacity-10 blur-2xl"
         :class="toneStyles" />
    <div class="flex items-start justify-between">
      <div class="space-y-1">
        <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">{{ label }}</p>
        <p class="font-display text-3xl font-bold tracking-tight text-foreground">{{ value }}</p>
        <p v-if="hint" class="text-xs text-muted-foreground">{{ hint }}</p>
      </div>
      <div v-if="icon" :class="cn('flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-glow', toneStyles)">
        <component :is="icon" class="h-5 w-5" />
      </div>
    </div>
    <div v-if="delta !== undefined" class="mt-4 flex items-center gap-1.5 text-xs font-medium">
      <span :class="positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'" class="inline-flex items-center gap-0.5">
        <ArrowUpRight v-if="positive" class="h-3.5 w-3.5" />
        <ArrowDownRight v-else class="h-3.5 w-3.5" />
        {{ Math.abs(delta) }}%
      </span>
      <span class="text-muted-foreground">vs mois précédent</span>
    </div>
  </div>
</template>

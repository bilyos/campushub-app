<script setup lang="ts">
import { computed } from 'vue'
import { cn, initials } from '@/lib/utils'

const props = defineProps<{
  src?: string | null
  name?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  class?: string
}>()

const sizeClass = computed(
  () =>
    ({
      sm: 'h-8 w-8 text-xs',
      md: 'h-10 w-10 text-sm',
      lg: 'h-14 w-14 text-base',
      xl: 'h-20 w-20 text-xl',
    })[props.size || 'md']
)

const colorFromName = computed(() => {
  if (!props.name) return 'bg-muted text-muted-foreground'
  const palette = [
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
    'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  ]
  const idx = props.name.charCodeAt(0) % palette.length
  return palette[idx]
})
</script>

<template>
  <div
    :class="
      cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold',
        sizeClass,
        !src && colorFromName,
        $props.class
      )
    "
  >
    <img v-if="src" :src="src" :alt="name || ''" class="h-full w-full object-cover" />
    <span v-else>{{ initials(name) }}</span>
  </div>
</template>

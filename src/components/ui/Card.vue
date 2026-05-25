<script setup lang="ts">
import { cn } from '@/lib/utils'
defineProps<{ class?: string; hover?: boolean }>()
</script>

<template>
  <div
    :class="
      cn(
        'rounded-2xl border border-border/60 bg-card text-card-foreground shadow-soft',
        hover && 'transition-shadow hover:shadow-premium',
        $props.class
      )
    "
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { cn } from '@/lib/utils'
defineProps<{ class?: string }>()
</script>

<template>
  <div :class="cn('shimmer rounded-md bg-muted', $props.class)" />
</template>

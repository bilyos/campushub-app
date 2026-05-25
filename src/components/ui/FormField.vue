<script setup lang="ts">
import { cn } from '@/lib/utils'
import Label from './Label.vue'

defineProps<{
  label?: string
  error?: string
  hint?: string
  required?: boolean
  for?: string
  class?: string
}>()
</script>

<template>
  <div :class="cn('space-y-1.5', $props.class)">
    <Label v-if="label" :for="for">
      {{ label }}
      <span v-if="required" class="text-destructive">*</span>
    </Label>
    <slot :error="!!error" />
    <p v-if="error" class="text-xs font-medium text-destructive animate-fade-in">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted-foreground">{{ hint }}</p>
  </div>
</template>

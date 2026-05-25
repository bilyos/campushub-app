<script setup lang="ts">
import type { Component } from 'vue'
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title?: string
  description?: string
  icon?: Component
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-muted/20 p-12 text-center animate-fade-in">
    <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-background shadow-soft">
      <component :is="icon || Inbox" class="h-6 w-6 text-muted-foreground" />
    </div>
    <h3 class="text-base font-semibold text-foreground">{{ title || 'Aucun élément' }}</h3>
    <p v-if="description" class="max-w-sm text-sm text-muted-foreground">{{ description }}</p>
    <div class="mt-2">
      <slot />
    </div>
  </div>
</template>

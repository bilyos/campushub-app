<script setup lang="ts">
import { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from 'radix-vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  variant?: 'default' | 'destructive' | 'separator' | 'label'
  class?: string
  disabled?: boolean
}>()

const emit = defineEmits<{ select: [event: Event] }>()
</script>

<template>
  <DropdownMenuSeparator v-if="props.variant === 'separator'" class="my-1 h-px bg-border" />
  <DropdownMenuLabel
    v-else-if="props.variant === 'label'"
    :class="cn('px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground', $props.class)"
  >
    <slot />
  </DropdownMenuLabel>
  <DropdownMenuItem
    v-else
    :disabled="disabled"
    :class="
      cn(
        'relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none transition-colors',
        'focus:bg-accent focus:text-accent-foreground',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        props.variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive',
        $props.class
      )
    "
    @select="(e) => emit('select', e)"
  >
    <slot />
  </DropdownMenuItem>
</template>

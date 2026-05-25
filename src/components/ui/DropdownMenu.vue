<script setup lang="ts">
import {
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
} from 'radix-vue'
import { cn } from '@/lib/utils'

defineProps<{ align?: 'start' | 'center' | 'end'; class?: string }>()
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <slot name="trigger" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        :align="align || 'end'"
        :side-offset="6"
        :class="cn(
          'z-50 min-w-[12rem] overflow-hidden rounded-xl border border-border/60 bg-popover p-1 text-popover-foreground shadow-premium animate-fade-in',
          $props.class
        )"
      >
        <slot />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

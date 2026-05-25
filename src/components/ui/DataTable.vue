<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed } from 'vue'
import { cn } from '@/lib/utils'
import Skeleton from './Skeleton.vue'
import EmptyState from './EmptyState.vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import Button from './Button.vue'

export interface Column<T> {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  width?: string
  formatter?: (row: T) => string | number
}

const props = defineProps<{
  columns: Array<Column<T>>
  rows: T[]
  loading?: boolean
  rowKey?: (row: T) => string
  emptyTitle?: string
  emptyDescription?: string
  page?: number
  pageSize?: number
  total?: number
  hover?: boolean
  class?: string
}>()

const emit = defineEmits<{
  rowClick: [row: T]
  'update:page': [page: number]
}>()

const totalPages = computed(() => {
  if (!props.total || !props.pageSize) return 1
  return Math.max(1, Math.ceil(props.total / props.pageSize))
})

function alignClass(align?: string) {
  return align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
}
</script>

<template>
  <div :class="cn('rounded-2xl border border-border/60 bg-card shadow-soft overflow-hidden', $props.class)">
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-muted/40">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="['px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground', alignClass(col.align)]"
              :style="col.width ? `width:${col.width}` : ''"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border/60">
          <template v-if="loading">
            <tr v-for="i in 6" :key="`skel-${i}`">
              <td v-for="col in columns" :key="col.key" class="px-4 py-4">
                <Skeleton class="h-4 w-full" />
              </td>
            </tr>
          </template>
          <template v-else-if="rows.length === 0">
            <tr>
              <td :colspan="columns.length" class="p-0">
                <EmptyState :title="emptyTitle" :description="emptyDescription" />
              </td>
            </tr>
          </template>
          <template v-else>
            <tr
              v-for="(row, i) in rows"
              :key="rowKey?.(row) ?? i"
              :class="[
                'transition-colors animate-fade-in',
                hover !== false && 'hover:bg-muted/40 cursor-pointer',
              ]"
              :style="`animation-delay:${i * 15}ms`"
              @click="emit('rowClick', row)"
            >
              <td
                v-for="col in columns"
                :key="col.key"
                :class="['px-4 py-3 text-sm text-foreground', alignClass(col.align)]"
              >
                <slot :name="`cell-${col.key}`" :row="row" :value="(row as Record<string, unknown>)[col.key]">
                  {{ col.formatter ? col.formatter(row) : (row as Record<string, unknown>)[col.key] }}
                </slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div
      v-if="!loading && rows.length > 0 && (page !== undefined && total !== undefined)"
      class="flex flex-col items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-4 py-3 text-sm sm:flex-row"
    >
      <p class="text-muted-foreground">
        {{ ((page - 1) * (pageSize || 10)) + 1 }}–{{ Math.min(page * (pageSize || 10), total) }} sur {{ total }}
      </p>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" :disabled="page <= 1" @click="emit('update:page', page - 1)">
          <ChevronLeft class="h-4 w-4" />
        </Button>
        <span class="px-2 text-muted-foreground">Page {{ page }} / {{ totalPages }}</span>
        <Button variant="outline" size="sm" :disabled="page >= totalPages" @click="emit('update:page', page + 1)">
          <ChevronRight class="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
</template>

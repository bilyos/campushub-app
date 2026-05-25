<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import Select from './Select.vue'
import { listStudents } from '@/api/students'

defineProps<{
  modelValue?: string | null
  classId?: string | null
  error?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const { data } = useQuery({
  queryKey: ['students.picker'],
  queryFn: () => listStudents({ page: 1, pageSize: 500 }),
})

const options = computed(() => [
  { value: '', label: 'Sélectionner un étudiant…' },
  ...((data.value?.data ?? []).map((s) => ({
    value: s.id,
    label: `${s.matricule} — ${s.first_name} ${s.last_name}`,
  }))),
])
</script>

<template>
  <Select
    :model-value="modelValue ?? ''"
    :options="options"
    :error="error"
    @update:model-value="(v) => emit('update:modelValue', String(v))"
  />
</template>

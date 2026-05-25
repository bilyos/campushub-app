<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import { Plus, AlertTriangle, Search } from 'lucide-vue-next'

import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Input from '@/components/ui/Input.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Select from '@/components/ui/Select.vue'
import Textarea from '@/components/ui/Textarea.vue'
import FormField from '@/components/ui/FormField.vue'
import Dialog from '@/components/ui/Dialog.vue'
import StudentPicker from '@/components/ui/StudentPicker.vue'
import DataTable, { type Column } from '@/components/ui/DataTable.vue'
import StatCard from '@/components/dashboard/StatCard.vue'

import { listAbsences, getAbsenceKPIs, justifyAbsence, createAbsence, type AbsenceWithStudent } from '@/api/absences'
import { listCourses } from '@/api/courses'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const qc = useQueryClient()

const search = ref('')
const debouncedSearch = ref('')
const setDebounced = useDebounceFn((v: string) => (debouncedSearch.value = v), 300)
const onSearch = (v: string) => {
  search.value = v
  setDebounced(v)
}

const { data: rows, isLoading } = useQuery({
  queryKey: computed(() => ['absences', debouncedSearch.value]),
  queryFn: () => listAbsences(debouncedSearch.value),
})
const { data: stats } = useQuery({ queryKey: ['absences.kpis'], queryFn: getAbsenceKPIs })
const { data: courses } = useQuery({ queryKey: ['courses'], queryFn: listCourses })

const columns: Column<AbsenceWithStudent>[] = [
  { key: 'student', label: 'Étudiant' },
  { key: 'date', label: 'Date' },
  { key: 'type', label: 'Type', align: 'center' },
  { key: 'justified', label: 'Justifiée', align: 'center' },
  { key: 'actions', label: '', align: 'right' },
]

async function onJustify(id: string) {
  try {
    await justifyAbsence(id, 'Justificatif fourni')
    toast.success('Absence justifiée')
    qc.invalidateQueries({ queryKey: ['absences'] })
    qc.invalidateQueries({ queryKey: ['absences.kpis'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  }
}

// ---- Create dialog ----
const open = ref(false)
const submitting = ref(false)
const form = ref({
  student_id: '',
  course_id: '',
  date: new Date().toISOString().slice(0, 10),
  type: 'absent' as 'absent' | 'late' | 'excused',
  duration_minutes: 60,
  justified: false,
  justification: '',
})

const courseOptions = computed(() => [
  { value: '', label: 'Aucun cours spécifique' },
  ...((courses.value ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))),
])

function resetForm() {
  form.value = {
    student_id: '',
    course_id: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'absent',
    duration_minutes: 60,
    justified: false,
    justification: '',
  }
}

async function submit() {
  if (!form.value.student_id) {
    toast.error('Étudiant requis')
    return
  }
  submitting.value = true
  try {
    await createAbsence({
      student_id: form.value.student_id,
      course_id: form.value.course_id || null,
      date: form.value.date,
      type: form.value.type,
      duration_minutes: Number(form.value.duration_minutes) || null,
      justified: form.value.justified,
      justification: form.value.justification || null,
    })
    toast.success('Absence enregistrée')
    open.value = false
    resetForm()
    qc.invalidateQueries({ queryKey: ['absences'] })
    qc.invalidateQueries({ queryKey: ['absences.kpis'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Absences" description="Suivez les absences et retards par étudiant.">
      <template #actions>
        <Button variant="premium" @click="open = true"><Plus class="h-4 w-4" />Marquer une absence</Button>
      </template>
    </PageHeader>

    <div class="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Absences totales" :value="stats?.total ?? 0" tone="primary" />
      <StatCard label="Non justifiées" :value="stats?.unjustified ?? 0" tone="danger" :icon="AlertTriangle" />
      <StatCard label="Justifiées" :value="stats?.justified ?? 0" tone="success" />
      <StatCard label="Retards" :value="stats?.late ?? 0" tone="warning" />
    </div>

    <Card class="mb-4 p-4">
      <div class="relative">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input :model-value="search" @update:model-value="(v) => onSearch(String(v))" placeholder="Rechercher un étudiant…" class="pl-10" />
      </div>
    </Card>

    <DataTable
      :columns="columns"
      :rows="rows ?? []"
      :loading="isLoading"
      :row-key="(r) => r.id"
      empty-title="Aucune absence"
      empty-description="Aucune absence enregistrée pour le moment."
    >
      <template #cell-student="{ row }">
        <div class="flex items-center gap-3">
          <Avatar :name="`${row.student?.first_name ?? ''} ${row.student?.last_name ?? ''}`" size="sm" />
          <div>
            <p class="text-sm font-medium">{{ row.student?.first_name }} {{ row.student?.last_name }}</p>
            <code class="text-xs text-muted-foreground">{{ row.student?.matricule }}</code>
          </div>
        </div>
      </template>
      <template #cell-date="{ row }">{{ formatDate(row.date) }}</template>
      <template #cell-type="{ row }">
        <Badge :variant="row.type === 'absent' ? 'danger' : row.type === 'late' ? 'warning' : 'info'">
          {{ row.type === 'absent' ? 'Absence' : row.type === 'late' ? 'Retard' : 'Excusée' }}
        </Badge>
      </template>
      <template #cell-justified="{ row }">
        <Badge :variant="row.justified ? 'success' : 'secondary'">{{ row.justified ? 'Oui' : 'Non' }}</Badge>
      </template>
      <template #cell-actions="{ row }">
        <Button v-if="!row.justified" size="sm" variant="ghost" @click.stop="onJustify(row.id)">Justifier</Button>
      </template>
    </DataTable>

    <!-- Create dialog -->
    <Dialog v-model:open="open" title="Marquer une absence" description="Enregistrez une absence ou un retard.">
      <div class="space-y-4">
        <FormField label="Étudiant" required>
          <StudentPicker v-model="form.student_id" />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Date" required>
            <Input v-model="form.date" type="date" />
          </FormField>
          <FormField label="Type" required>
            <Select
              :model-value="form.type"
              @update:model-value="(v) => (form.type = v as 'absent' | 'late' | 'excused')"
              :options="[
                { value: 'absent', label: 'Absence' },
                { value: 'late', label: 'Retard' },
                { value: 'excused', label: 'Excusée' },
              ]"
            />
          </FormField>
        </div>
        <FormField label="Cours">
          <Select v-model="form.course_id" :options="courseOptions" />
        </FormField>
        <FormField label="Durée (minutes)">
          <Input v-model.number="form.duration_minutes" type="number" min="0" />
        </FormField>
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.justified" type="checkbox" class="h-4 w-4 rounded accent-primary" />
          Absence justifiée
        </label>
        <FormField v-if="form.justified" label="Motif">
          <Textarea v-model="form.justification" rows="3" placeholder="Détails du justificatif…" />
        </FormField>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="outline" @click="open = false">Annuler</Button>
          <Button variant="premium" :loading="submitting" @click="submit">Enregistrer</Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

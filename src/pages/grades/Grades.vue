<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { Download, Printer, Plus } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Select from '@/components/ui/Select.vue'
import Input from '@/components/ui/Input.vue'
import Textarea from '@/components/ui/Textarea.vue'
import Dialog from '@/components/ui/Dialog.vue'
import FormField from '@/components/ui/FormField.vue'
import StudentPicker from '@/components/ui/StudentPicker.vue'
import DataTable, { type Column } from '@/components/ui/DataTable.vue'

import { listClasses } from '@/api/classes'
import { listCourses } from '@/api/courses'
import { getClassRanking, createGrade, type RankedStudent } from '@/api/grades'
import { gradeAppreciation } from '@/lib/utils'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const qc = useQueryClient()
const classFilter = ref('')
const courseFilter = ref('')

const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: listClasses })
const { data: courses } = useQuery({ queryKey: ['courses'], queryFn: listCourses })

watch(classes, (v) => {
  if (!classFilter.value && v && v.length) classFilter.value = v[0].id
})
watch(courses, (v) => {
  if (!courseFilter.value && v && v.length) courseFilter.value = v[0].id
})

const { data: ranking, isLoading } = useQuery({
  queryKey: computed(() => ['grades.ranking', classFilter.value]),
  queryFn: () => getClassRanking(classFilter.value),
  enabled: computed(() => !!classFilter.value),
})

const rows = computed(() => ranking.value ?? [])

const columns: Column<RankedStudent>[] = [
  { key: 'rank', label: 'Rang', align: 'center', width: '64px' },
  { key: 'matricule', label: 'Matricule' },
  { key: 'name', label: 'Étudiant' },
  { key: 'count', label: 'Évaluations', align: 'center' },
  { key: 'average', label: 'Moyenne', align: 'right' },
  { key: 'appreciation', label: 'Appréciation', align: 'right' },
]

const classOptions = computed(() => (classes.value ?? []).map((c) => ({ value: c.id, label: c.name })))
const courseOptions = computed(() => (courses.value ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` })))

function onExport() {
  toast.success('Bulletin exporté', 'Téléchargement simulé.')
}

// ---- Create dialog ----
const open = ref(false)
const submitting = ref(false)
const form = ref({
  student_id: '',
  course_id: '',
  assessment_type: 'CC1',
  score: 12,
  max_score: 20,
  weight: 1,
  comment: '',
})

function openDialog() {
  form.value = {
    student_id: '',
    course_id: courseFilter.value || '',
    assessment_type: 'CC1',
    score: 12,
    max_score: 20,
    weight: 1,
    comment: '',
  }
  open.value = true
}

async function submit() {
  if (!form.value.student_id) return toast.error('Étudiant requis')
  if (!form.value.course_id) return toast.error('Cours requis')
  if (form.value.score < 0 || form.value.score > form.value.max_score) {
    return toast.error('Note invalide', `0 ≤ note ≤ ${form.value.max_score}`)
  }
  submitting.value = true
  try {
    await createGrade({
      student_id: form.value.student_id,
      course_id: form.value.course_id,
      assessment_type: form.value.assessment_type,
      score: Number(form.value.score),
      max_score: Number(form.value.max_score),
      weight: Number(form.value.weight),
      comment: form.value.comment || null,
    })
    toast.success('Note enregistrée', `${form.value.score}/${form.value.max_score}`)
    open.value = false
    qc.invalidateQueries({ queryKey: ['grades.ranking'] })
    qc.invalidateQueries({ queryKey: ['student.grades'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Notes & Bulletins" description="Saisie, classement et appréciations automatiques.">
      <template #actions>
        <Button variant="outline" @click="onExport"><Printer class="h-4 w-4" />Imprimer bulletins</Button>
        <Button variant="outline" @click="onExport"><Download class="h-4 w-4" />Exporter PDF</Button>
        <Button variant="premium" @click="openDialog"><Plus class="h-4 w-4" />Saisir une note</Button>
      </template>
    </PageHeader>

    <Card class="mb-4 p-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <Select v-model="classFilter" :options="[{ value: '', label: 'Toutes les classes' }, ...classOptions]" class="sm:w-64" />
        <Select v-model="courseFilter" :options="[{ value: '', label: 'Tous les cours' }, ...courseOptions]" class="sm:w-64" />
      </div>
    </Card>

    <DataTable
      :columns="columns"
      :rows="rows"
      :loading="isLoading"
      :row-key="(r) => r.id"
      empty-title="Aucune note disponible"
      empty-description="Aucun étudiant dans cette classe ou aucune note saisie."
    >
      <template #cell-rank="{ row }">
        <span
          :class="[
            'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
            row.rank === 1 ? 'bg-amber-100 text-amber-700' : row.rank <= 3 ? 'bg-sky-100 text-sky-700' : 'bg-muted text-muted-foreground',
          ]"
        >{{ row.rank }}</span>
      </template>
      <template #cell-matricule="{ row }">
        <code class="rounded bg-muted/60 px-1.5 py-0.5 text-xs">{{ row.matricule }}</code>
      </template>
      <template #cell-average="{ row }">
        <span class="font-display text-base font-bold">{{ row.average }}/20</span>
      </template>
      <template #cell-appreciation="{ row }">
        <Badge :variant="gradeAppreciation(row.average).tone === 'danger' ? 'danger' : gradeAppreciation(row.average).tone">
          {{ gradeAppreciation(row.average).label }}
        </Badge>
      </template>
    </DataTable>

    <Dialog v-model:open="open" title="Saisir une note" description="Ajoutez une évaluation à un étudiant.">
      <div class="space-y-4">
        <FormField label="Étudiant" required>
          <StudentPicker v-model="form.student_id" />
        </FormField>
        <FormField label="Cours" required>
          <Select v-model="form.course_id" :options="[{ value: '', label: 'Sélectionner…' }, ...courseOptions]" />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Type d'évaluation" required>
            <Select
              v-model="form.assessment_type"
              :options="[
                { value: 'CC1', label: 'Contrôle continu 1' },
                { value: 'CC2', label: 'Contrôle continu 2' },
                { value: 'CC3', label: 'Contrôle continu 3' },
                { value: 'TP', label: 'Travaux pratiques' },
                { value: 'Examen', label: 'Examen final' },
                { value: 'Rattrapage', label: 'Rattrapage' },
              ]"
            />
          </FormField>
          <FormField label="Coefficient">
            <Input v-model.number="form.weight" type="number" step="0.5" min="0.5" max="5" />
          </FormField>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Note" required>
            <Input v-model.number="form.score" type="number" step="0.25" min="0" :max="form.max_score" />
          </FormField>
          <FormField label="Sur (max)">
            <Input v-model.number="form.max_score" type="number" min="1" max="100" />
          </FormField>
        </div>
        <FormField label="Commentaire">
          <Textarea v-model="form.comment" rows="2" placeholder="Optionnel — appréciation de l'enseignant" />
        </FormField>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="outline" @click="open = false">Annuler</Button>
          <Button variant="premium" :loading="submitting" @click="submit">Enregistrer</Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

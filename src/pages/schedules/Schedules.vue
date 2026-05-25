<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { Plus, ChevronLeft, ChevronRight, MapPin } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Select from '@/components/ui/Select.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { listClasses } from '@/api/classes'
import { listCourses } from '@/api/courses'
import { listSchedulesByClass, createSchedule } from '@/api/schedules'
import { useToast } from '@/composables/useToast'
import dayjs from 'dayjs'

const toast = useToast()
const qc = useQueryClient()

const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const hours = Array.from({ length: 10 }, (_, i) => i + 8) // 08h–17h

const classFilter = ref('')
const weekOffset = ref(0)

const { data: classes } = useQuery({ queryKey: ['classes'], queryFn: listClasses })
const { data: courses } = useQuery({ queryKey: ['courses'], queryFn: listCourses })
const { data: schedules } = useQuery({
  queryKey: computed(() => ['schedules', classFilter.value]),
  queryFn: () => listSchedulesByClass(classFilter.value),
  enabled: computed(() => !!classFilter.value),
})

watch(classes, (v) => {
  if (!classFilter.value && v && v.length) classFilter.value = v[0].id
})

const weekRange = computed(() => {
  const start = dayjs().startOf('week').add(1, 'day').add(weekOffset.value, 'week')
  const end = start.add(5, 'day')
  return `${start.format('DD MMM')} → ${end.format('DD MMM YYYY')}`
})

const courseById = computed(() => new Map((courses.value ?? []).map((c) => [c.id, c])))

const cellsByDay = computed(() => {
  const items = schedules.value ?? []
  const map = new Map<number, typeof items>()
  for (const it of items) {
    const arr = map.get(it.day_of_week) || []
    arr.push(it)
    map.set(it.day_of_week, arr)
  }
  return map
})

const palette = ['from-emerald-500 to-emerald-700', 'from-sky-500 to-sky-700', 'from-violet-500 to-violet-700', 'from-amber-500 to-amber-700']
function colorFor(courseId: string) {
  const idx = (courseId.charCodeAt(courseId.length - 1) || 0) % palette.length
  return palette[idx]
}

const classOptions = computed(() => (classes.value ?? []).map((c) => ({ value: c.id, label: c.name })))
const courseOptions = computed(() => (courses.value ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` })))

// ---- Create dialog ----
const open = ref(false)
const submitting = ref(false)
const form = ref({
  class_id: '',
  course_id: '',
  day_of_week: 1,
  start_time: '08:00',
  end_time: '10:00',
  room: '',
})

function openDialog() {
  form.value = {
    class_id: classFilter.value || '',
    course_id: '',
    day_of_week: 1,
    start_time: '08:00',
    end_time: '10:00',
    room: '',
  }
  open.value = true
}

async function submit() {
  if (!form.value.class_id) return toast.error('Classe requise')
  if (!form.value.course_id) return toast.error('Cours requis')
  if (form.value.end_time <= form.value.start_time) return toast.error('Heure de fin invalide')

  submitting.value = true
  try {
    await createSchedule({
      class_id: form.value.class_id,
      course_id: form.value.course_id,
      day_of_week: Number(form.value.day_of_week),
      start_time: form.value.start_time,
      end_time: form.value.end_time,
      room: form.value.room || null,
      recurring: true,
    })
    toast.success('Créneau ajouté')
    open.value = false
    qc.invalidateQueries({ queryKey: ['schedules'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Emploi du temps" description="Vue hebdomadaire des cours et salles.">
      <template #actions>
        <div class="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
          <Button variant="ghost" size="sm" @click="weekOffset--"><ChevronLeft class="h-4 w-4" /></Button>
          <span class="px-2 text-sm font-medium">{{ weekRange }}</span>
          <Button variant="ghost" size="sm" @click="weekOffset++"><ChevronRight class="h-4 w-4" /></Button>
        </div>
        <Button variant="outline" @click="weekOffset = 0">Aujourd'hui</Button>
        <Button variant="premium" @click="openDialog"><Plus class="h-4 w-4" />Nouveau créneau</Button>
      </template>
    </PageHeader>

    <Card class="mb-4 p-4">
      <Select v-model="classFilter" :options="classOptions" class="sm:w-64" />
    </Card>

    <Card class="overflow-hidden p-0">
      <div class="grid grid-cols-[80px_repeat(6,minmax(140px,1fr))] divide-x divide-border/60">
        <div class="bg-muted/40 p-3 text-xs font-semibold uppercase text-muted-foreground">Heure</div>
        <div v-for="(d, i) in days" :key="d" class="bg-muted/40 p-3 text-center text-xs font-semibold uppercase text-muted-foreground">
          <p>{{ d }}</p>
          <p class="mt-0.5 text-[10px] font-medium normal-case text-muted-foreground/80">
            {{ dayjs().startOf('week').add(1 + i, 'day').add(weekOffset, 'week').format('DD MMM') }}
          </p>
        </div>

        <template v-for="h in hours" :key="h">
          <div class="border-t border-border/60 p-2 text-xs text-muted-foreground">{{ String(h).padStart(2, '0') }}:00</div>
          <div
            v-for="(_, di) in days"
            :key="`${h}-${di}`"
            class="relative min-h-[64px] border-t border-border/60 p-1"
          >
            <template v-for="item in (cellsByDay.get(di + 1) || []).filter((it) => parseInt(it.start_time.slice(0,2)) === h)" :key="item.id">
              <div
                :class="['absolute inset-x-1 rounded-lg bg-gradient-to-br p-2 text-white shadow-soft', colorFor(item.course_id)]"
                :style="`top: 4px; bottom: 4px;`"
              >
                <p class="text-xs font-semibold leading-tight">{{ courseById.get(item.course_id)?.name ?? 'Cours' }}</p>
                <p class="text-[10px] opacity-90">{{ item.start_time }} – {{ item.end_time }}</p>
                <p v-if="item.room" class="mt-1 inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium">
                  <MapPin class="h-3 w-3" />{{ item.room }}
                </p>
              </div>
            </template>
          </div>
        </template>
      </div>
    </Card>

    <Dialog v-model:open="open" title="Nouveau créneau" description="Ajoutez un cours à l'emploi du temps.">
      <div class="space-y-4">
        <FormField label="Classe" required>
          <Select v-model="form.class_id" :options="[{ value: '', label: 'Sélectionner…' }, ...classOptions]" />
        </FormField>
        <FormField label="Cours" required>
          <Select v-model="form.course_id" :options="[{ value: '', label: 'Sélectionner…' }, ...courseOptions]" />
        </FormField>
        <FormField label="Jour" required>
          <Select
            :model-value="form.day_of_week"
            @update:model-value="(v) => (form.day_of_week = Number(v))"
            :options="[
              { value: 1, label: 'Lundi' },
              { value: 2, label: 'Mardi' },
              { value: 3, label: 'Mercredi' },
              { value: 4, label: 'Jeudi' },
              { value: 5, label: 'Vendredi' },
              { value: 6, label: 'Samedi' },
              { value: 0, label: 'Dimanche' },
            ]"
          />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Heure de début" required>
            <Input v-model="form.start_time" type="time" />
          </FormField>
          <FormField label="Heure de fin" required>
            <Input v-model="form.end_time" type="time" />
          </FormField>
        </div>
        <FormField label="Salle">
          <Input v-model="form.room" placeholder="A101, B202…" />
        </FormField>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="outline" @click="open = false">Annuler</Button>
          <Button variant="premium" :loading="submitting" @click="submit">Ajouter</Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

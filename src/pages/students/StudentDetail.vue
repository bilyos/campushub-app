<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockPayments, mockAbsences } from '@/lib/mock'
import { ArrowLeft, Edit2, Phone, MapPin, Calendar, Hash, Flag, BookOpen } from 'lucide-vue-next'

import Button from '@/components/ui/Button.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Skeleton from '@/components/ui/Skeleton.vue'

import { getStudent } from '@/api/students'
import { getGradesByStudent } from '@/api/grades'
import { formatDate, formatCurrency, gradeAppreciation } from '@/lib/utils'
import type { Absence, Payment } from '@/types/database'

const route = useRoute()
const router = useRouter()

const studentId = computed(() => route.params.id as string)

const { data: student, isLoading } = useQuery({
  queryKey: computed(() => ['student', studentId.value]),
  queryFn: () => getStudent(studentId.value),
})

const { data: grades } = useQuery({
  queryKey: computed(() => ['student.grades', studentId.value]),
  queryFn: () => getGradesByStudent(studentId.value),
})

const { data: absences } = useQuery({
  queryKey: computed(() => ['student.absences', studentId.value]),
  queryFn: async (): Promise<Absence[]> => {
    if (MOCK_ENABLED) return mockAbsences.filter((a) => a.student_id === studentId.value)
    const { data, error } = await supabase
      .from('absences')
      .select('*')
      .eq('student_id', studentId.value)
      .order('date', { ascending: false })
      .limit(10)
    if (error) {
      console.error('[student.absences]', error)
      return []
    }
    return (data ?? []) as Absence[]
  },
})

const { data: payments } = useQuery({
  queryKey: computed(() => ['student.payments', studentId.value]),
  queryFn: async (): Promise<Payment[]> => {
    if (MOCK_ENABLED) return mockPayments.filter((p) => p.student_id === studentId.value)
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('student_id', studentId.value)
      .order('created_at', { ascending: false })
      .limit(10)
    if (error) {
      console.error('[student.payments]', error)
      return []
    }
    return (data ?? []) as Payment[]
  },
})

const average = computed(() => {
  const g = grades.value ?? []
  if (g.length === 0) return null
  const sum = g.reduce((acc, x) => acc + Number(x.score) * Number(x.weight), 0)
  const w = g.reduce((acc, x) => acc + Number(x.weight), 0)
  return w > 0 ? Math.round((sum / w) * 100) / 100 : 0
})

const appreciation = computed(() => (average.value !== null ? gradeAppreciation(average.value) : null))
</script>

<template>
  <div>
    <Button variant="ghost" size="sm" class="mb-4" @click="router.push('/students')">
      <ArrowLeft class="h-4 w-4" />
      Retour
    </Button>

    <div v-if="isLoading" class="space-y-4">
      <Skeleton class="h-40 w-full rounded-2xl" />
      <div class="grid gap-4 lg:grid-cols-3">
        <Skeleton class="h-64 rounded-2xl lg:col-span-2" />
        <Skeleton class="h-64 rounded-2xl" />
      </div>
    </div>

    <div v-else-if="student" class="space-y-6">
      <Card class="overflow-hidden">
        <div class="relative h-32 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800">
          <div class="absolute inset-0 grid-bg opacity-20" />
        </div>
        <div class="-mt-12 flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:gap-6">
          <Avatar :name="`${student.first_name} ${student.last_name}`" size="xl" class="ring-4 ring-card" />
          <div class="flex-1 sm:mb-2">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="font-display text-2xl font-bold tracking-tight">{{ student.first_name }} {{ student.last_name }}</h1>
              <Badge :variant="student.status === 'active' ? 'success' : 'warning'">{{ student.status }}</Badge>
            </div>
            <p class="text-sm text-muted-foreground">
              <code class="rounded bg-muted/60 px-1.5 py-0.5">{{ student.matricule }}</code>
              <span class="mx-2">·</span>
              {{ student.class?.name || 'Aucune classe' }}
            </p>
          </div>
          <Button variant="outline" @click="router.push(`/students/${student.id}/edit`)">
            <Edit2 class="h-4 w-4" />
            Modifier
          </Button>
        </div>
      </Card>

      <div class="grid gap-4 lg:grid-cols-3">
        <Card class="lg:col-span-1">
          <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
          <CardContent class="space-y-3 text-sm">
            <div class="flex items-start gap-2">
              <Hash class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Matricule</p>
                <p class="font-medium">{{ student.matricule }}</p>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <Calendar class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Naissance</p>
                <p class="font-medium">{{ formatDate(student.date_of_birth) }}</p>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <Flag class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Nationalité</p>
                <p class="font-medium">{{ student.nationality || '—' }}</p>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <Phone class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Téléphone</p>
                <p class="font-medium">{{ student.phone || '—' }}</p>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <MapPin class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Adresse</p>
                <p class="font-medium">{{ student.address || '—' }}</p>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <BookOpen class="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p class="text-xs text-muted-foreground">Classe</p>
                <p class="font-medium">{{ student.class?.name || '—' }}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="lg:col-span-2">
          <CardHeader><CardTitle>Performance académique</CardTitle></CardHeader>
          <CardContent>
            <div class="mb-6 grid gap-4 sm:grid-cols-3">
              <div class="rounded-xl border border-border/60 p-4">
                <p class="text-xs text-muted-foreground">Moyenne générale</p>
                <p class="mt-1 font-display text-2xl font-bold">{{ average !== null ? `${average}/20` : '—' }}</p>
                <Badge v-if="appreciation" :variant="appreciation.tone === 'danger' ? 'danger' : appreciation.tone" class="mt-2">
                  {{ appreciation.label }}
                </Badge>
              </div>
              <div class="rounded-xl border border-border/60 p-4">
                <p class="text-xs text-muted-foreground">Évaluations</p>
                <p class="mt-1 font-display text-2xl font-bold">{{ (grades ?? []).length }}</p>
              </div>
              <div class="rounded-xl border border-border/60 p-4">
                <p class="text-xs text-muted-foreground">Absences</p>
                <p class="mt-1 font-display text-2xl font-bold">{{ (absences ?? []).length }}</p>
              </div>
            </div>

            <h3 class="mb-2 text-sm font-semibold">Notes récentes</h3>
            <ul class="divide-y divide-border/60 text-sm">
              <li v-for="g in (grades ?? []).slice(0, 5)" :key="g.id" class="flex items-center justify-between py-2">
                <div>
                  <p class="font-medium">{{ g.assessment_type }}</p>
                  <p class="text-xs text-muted-foreground">{{ formatDate(g.graded_at) }}</p>
                </div>
                <Badge :variant="g.score >= 14 ? 'success' : g.score >= 10 ? 'info' : 'danger'">
                  {{ g.score }}/{{ g.max_score }}
                </Badge>
              </li>
              <li v-if="!grades || grades.length === 0" class="py-4 text-center text-muted-foreground">Aucune note disponible.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Paiements</CardTitle></CardHeader>
        <CardContent>
          <ul v-if="payments && payments.length" class="divide-y divide-border/60 text-sm">
            <li v-for="p in payments" :key="p.id" class="flex items-center justify-between py-3">
              <div>
                <p class="font-medium">{{ p.description }}</p>
                <p class="text-xs text-muted-foreground">{{ p.invoice_number }} · {{ formatDate(p.due_date) }}</p>
              </div>
              <div class="text-right">
                <p class="font-semibold">{{ formatCurrency(p.amount_paid, p.currency) }} / {{ formatCurrency(p.amount, p.currency) }}</p>
                <Badge :variant="p.status === 'paid' ? 'success' : p.status === 'overdue' ? 'danger' : 'warning'" class="mt-1">
                  {{ p.status }}
                </Badge>
              </div>
            </li>
          </ul>
          <p v-else class="py-4 text-center text-sm text-muted-foreground">Aucun paiement enregistré.</p>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

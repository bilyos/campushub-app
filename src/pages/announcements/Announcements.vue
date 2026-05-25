<script setup lang="ts">
import { ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { Plus, Megaphone } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Dialog from '@/components/ui/Dialog.vue'
import Input from '@/components/ui/Input.vue'
import Textarea from '@/components/ui/Textarea.vue'
import Select from '@/components/ui/Select.vue'
import FormField from '@/components/ui/FormField.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Skeleton from '@/components/ui/Skeleton.vue'
import { listAnnouncements, createAnnouncement } from '@/api/announcements'
import { fromNow, formatDate } from '@/lib/utils'
import { useToast } from '@/composables/useToast'
import type { Announcement } from '@/types/database'

const toast = useToast()
const qc = useQueryClient()

const { data: items, isLoading } = useQuery({
  queryKey: ['announcements'],
  queryFn: listAnnouncements,
})

const open = ref(false)
const submitting = ref(false)
const form = ref<{
  title: string
  body: string
  priority: Announcement['priority']
  audience: Announcement['audience']
}>({ title: '', body: '', priority: 'normal', audience: 'all' })

async function publish() {
  if (!form.value.title.trim() || !form.value.body.trim()) {
    toast.error('Champs requis', 'Le titre et le corps sont obligatoires.')
    return
  }
  submitting.value = true
  try {
    await createAnnouncement({
      title: form.value.title,
      body: form.value.body,
      priority: form.value.priority,
      audience: form.value.audience,
    })
    open.value = false
    form.value = { title: '', body: '', priority: 'normal', audience: 'all' }
    toast.success('Annonce publiée', 'Votre annonce est visible.')
    qc.invalidateQueries({ queryKey: ['announcements'] })
    qc.invalidateQueries({ queryKey: ['dashboard.announcements'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    submitting.value = false
  }
}

function priorityTone(p: Announcement['priority']) {
  return ({ urgent: 'danger', high: 'warning', normal: 'info', low: 'secondary' } as const)[p]
}
</script>

<template>
  <div>
    <PageHeader title="Annonces" description="Communiquez avec les étudiants et les équipes.">
      <template #actions>
        <Button variant="premium" @click="open = true"><Plus class="h-4 w-4" />Nouvelle annonce</Button>
      </template>
    </PageHeader>

    <div v-if="isLoading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Skeleton v-for="i in 3" :key="i" class="h-48 w-full rounded-2xl" />
    </div>

    <div v-else-if="!items || items.length === 0">
      <EmptyState title="Aucune annonce" description="Créez votre première annonce." :icon="Megaphone">
        <Button variant="premium" @click="open = true"><Plus class="h-4 w-4" />Créer une annonce</Button>
      </EmptyState>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card v-for="a in items" :key="a.id" hover class="overflow-hidden">
        <div class="h-1.5 bg-gradient-to-r"
             :class="a.priority === 'urgent' ? 'from-rose-500 to-rose-700' : a.priority === 'high' ? 'from-amber-500 to-amber-700' : a.priority === 'normal' ? 'from-sky-500 to-sky-700' : 'from-muted to-muted'" />
        <CardContent class="space-y-3 p-5">
          <div class="flex flex-wrap items-center gap-2">
            <Badge :variant="priorityTone(a.priority)">{{ a.priority }}</Badge>
            <Badge variant="outline">{{ a.audience }}</Badge>
            <span class="ml-auto text-xs text-muted-foreground">{{ fromNow(a.published_at) }}</span>
          </div>
          <h3 class="font-display text-lg font-semibold leading-tight">{{ a.title }}</h3>
          <p class="text-sm text-muted-foreground line-clamp-4">{{ a.body }}</p>
          <p class="text-xs text-muted-foreground">Publié le {{ formatDate(a.published_at) }}</p>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="open" title="Nouvelle annonce" description="Diffusez un message à votre audience.">
      <div class="space-y-4">
        <FormField label="Titre" required>
          <Input v-model="form.title" placeholder="Rentrée 2026…" />
        </FormField>
        <FormField label="Message" required>
          <Textarea v-model="form.body" rows="5" placeholder="Détails de l'annonce…" />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="Priorité">
            <Select
              :model-value="form.priority"
              @update:model-value="(v) => (form.priority = v as Announcement['priority'])"
              :options="[
                { value: 'low', label: 'Faible' },
                { value: 'normal', label: 'Normale' },
                { value: 'high', label: 'Haute' },
                { value: 'urgent', label: 'Urgente' },
              ]"
            />
          </FormField>
          <FormField label="Audience">
            <Select
              :model-value="form.audience"
              @update:model-value="(v) => (form.audience = v as Announcement['audience'])"
              :options="[
                { value: 'all', label: 'Tout le monde' },
                { value: 'students', label: 'Étudiants' },
                { value: 'teachers', label: 'Enseignants' },
                { value: 'staff', label: 'Personnel admin.' },
              ]"
            />
          </FormField>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="outline" @click="open = false">Annuler</Button>
          <Button variant="premium" :loading="submitting" @click="publish">Publier</Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

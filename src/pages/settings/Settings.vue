<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { User, Lock, Palette, Bell, Building2, Globe } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Select from '@/components/ui/Select.vue'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { useToast } from '@/composables/useToast'
import { updateProfile } from '@/api/profile'
import { cn } from '@/lib/utils'

const auth = useAuthStore()
const ui = useUIStore()
const toast = useToast()

const tabs = [
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'security', label: 'Sécurité', icon: Lock },
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'organization', label: 'Établissement', icon: Building2 },
  { id: 'locale', label: 'Langue & région', icon: Globe },
] as const

const active = ref<(typeof tabs)[number]['id']>('profile')

const form = ref({
  full_name: auth.profile?.full_name ?? '',
  email: auth.profile?.email ?? '',
  phone: auth.profile?.phone ?? '',
})

// Keep form in sync if profile arrives later
watch(
  () => auth.profile,
  (p) => {
    if (p) {
      form.value.full_name = p.full_name
      form.value.email = p.email
      form.value.phone = p.phone ?? ''
    }
  },
  { immediate: true }
)

const passwordForm = ref({ current: '', next: '', confirm: '' })
const savingProfile = ref(false)
const changingPwd = ref(false)

async function saveProfile() {
  if (!auth.profile) return
  savingProfile.value = true
  try {
    const updated = await updateProfile(auth.profile.id, {
      full_name: form.value.full_name,
      phone: form.value.phone || null,
    })
    auth.profile = updated
    toast.success('Profil enregistré', 'Vos informations ont été mises à jour.')
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    savingProfile.value = false
  }
}

async function changePassword() {
  if (passwordForm.value.next !== passwordForm.value.confirm) {
    toast.error('Mots de passe différents')
    return
  }
  if (passwordForm.value.next.length < 8) {
    toast.error('Mot de passe trop court', 'Au moins 8 caractères.')
    return
  }
  changingPwd.value = true
  try {
    const { error } = await auth.updatePassword(passwordForm.value.next)
    if (error) throw new Error(error.message)
    toast.success('Mot de passe mis à jour')
    passwordForm.value = { current: '', next: '', confirm: '' }
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    changingPwd.value = false
  }
}

const themeOptions = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
]

const themeLabel = computed(() => themeOptions.find((o) => o.value === ui.theme)?.label)
</script>

<template>
  <div>
    <PageHeader title="Paramètres" description="Gérez votre compte et les préférences de l'application." />

    <div class="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside class="space-y-1">
        <button
          v-for="t in tabs"
          :key="t.id"
          :class="cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
            active === t.id ? 'bg-primary text-primary-foreground shadow-glow' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          )"
          @click="active = t.id"
        >
          <component :is="t.icon" class="h-4 w-4" />
          {{ t.label }}
        </button>
      </aside>

      <div>
        <Card v-if="active === 'profile'">
          <CardHeader>
            <CardTitle>Profil</CardTitle>
            <CardDescription>Vos informations personnelles.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-5">
            <div class="flex items-center gap-4">
              <Avatar :name="form.full_name" size="xl" />
              <div>
                <Button variant="outline" size="sm">Changer la photo</Button>
                <p class="mt-1 text-xs text-muted-foreground">JPG, PNG (max 2 MB)</p>
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <FormField label="Nom complet"><Input v-model="form.full_name" /></FormField>
              <FormField label="Email" hint="Modifiable via Supabase Auth"><Input v-model="form.email" type="email" disabled /></FormField>
              <FormField label="Téléphone"><Input v-model="form.phone" /></FormField>
              <FormField label="Rôle">
                <Input :model-value="auth.profile?.role" disabled />
              </FormField>
            </div>
            <div class="flex justify-end">
              <Button variant="premium" :loading="savingProfile" @click="saveProfile">Enregistrer</Button>
            </div>
          </CardContent>
        </Card>

        <Card v-else-if="active === 'security'">
          <CardHeader>
            <CardTitle>Mot de passe</CardTitle>
            <CardDescription>Mettez à jour votre mot de passe régulièrement.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <FormField label="Mot de passe actuel"><Input v-model="passwordForm.current" type="password" /></FormField>
            <FormField label="Nouveau mot de passe" hint="8+ caractères"><Input v-model="passwordForm.next" type="password" /></FormField>
            <FormField label="Confirmer"><Input v-model="passwordForm.confirm" type="password" /></FormField>
            <div class="flex justify-end">
              <Button variant="premium" :loading="changingPwd" @click="changePassword">Mettre à jour</Button>
            </div>
          </CardContent>
        </Card>

        <Card v-else-if="active === 'appearance'">
          <CardHeader>
            <CardTitle>Apparence</CardTitle>
            <CardDescription>Personnalisez l'interface selon vos préférences.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-5">
            <FormField label="Thème" :hint="`Actuel : ${themeLabel}`">
              <div class="grid grid-cols-3 gap-3">
                <button
                  v-for="o in themeOptions"
                  :key="o.value"
                  @click="ui.theme = o.value as 'light' | 'dark' | 'system'"
                  :class="cn(
                    'rounded-xl border-2 p-3 text-left transition-all',
                    ui.theme === o.value ? 'border-primary bg-primary/5' : 'border-border hover:border-foreground/20'
                  )"
                >
                  <div :class="o.value === 'light' ? 'bg-white' : o.value === 'dark' ? 'bg-zinc-900' : 'bg-gradient-to-br from-white to-zinc-900'" class="mb-2 h-16 rounded-lg border border-border" />
                  <p class="text-sm font-medium">{{ o.label }}</p>
                </button>
              </div>
            </FormField>
          </CardContent>
        </Card>

        <Card v-else-if="active === 'notifications'">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Choisissez les notifications que vous souhaitez recevoir.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <label v-for="item in ['Nouvelles inscriptions', 'Paiements reçus', 'Annonces officielles', 'Alertes système']" :key="item" class="flex items-center justify-between rounded-xl border border-border/60 p-3">
              <div>
                <p class="text-sm font-medium">{{ item }}</p>
                <p class="text-xs text-muted-foreground">Recevoir une notification en temps réel.</p>
              </div>
              <input type="checkbox" checked class="h-5 w-5 rounded accent-primary" />
            </label>
          </CardContent>
        </Card>

        <Card v-else-if="active === 'organization'">
          <CardHeader>
            <CardTitle>Établissement</CardTitle>
            <CardDescription>Informations générales de l'université.</CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <FormField label="Nom de l'établissement"><Input model-value="Université Dakar Premium" /></FormField>
            <FormField label="Année académique"><Input model-value="2025-2026" /></FormField>
            <FormField label="Adresse"><Input model-value="Dakar, Sénégal" /></FormField>
            <FormField label="Devise"><Input model-value="XOF (Franc CFA)" /></FormField>
          </CardContent>
        </Card>

        <Card v-else-if="active === 'locale'">
          <CardHeader>
            <CardTitle>Langue & région</CardTitle>
          </CardHeader>
          <CardContent class="space-y-4">
            <FormField label="Langue">
              <Select model-value="fr" :options="[{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }]" />
            </FormField>
            <FormField label="Fuseau horaire">
              <Select model-value="Africa/Dakar" :options="[{ value: 'Africa/Dakar', label: 'Africa/Dakar (UTC+0)' }, { value: 'Africa/Abidjan', label: 'Africa/Abidjan (UTC+0)' }]" />
            </FormField>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

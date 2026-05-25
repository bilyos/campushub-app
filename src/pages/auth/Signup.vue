<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import Select from '@/components/ui/Select.vue'
import { User, Mail, Lock, ArrowRight } from 'lucide-vue-next'
import type { UserRole } from '@/types/database'

const router = useRouter()
const auth = useAuthStore()
const toast = useToast()
const loading = ref(false)

const schema = toTypedSchema(
  z
    .object({
      fullName: z.string().min(2, '2 caractères minimum'),
      email: z.string().email('Email invalide'),
      role: z.enum(['student', 'teacher', 'administration', 'accountant']),
      password: z.string().min(8, 'Au moins 8 caractères').regex(/[A-Z]/, 'Une majuscule requise').regex(/[0-9]/, 'Un chiffre requis'),
      confirm: z.string(),
      terms: z.literal(true, { errorMap: () => ({ message: 'Vous devez accepter les conditions' }) }),
    })
    .refine((d) => d.password === d.confirm, { message: 'Les mots de passe ne correspondent pas', path: ['confirm'] })
)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: { fullName: '', email: '', role: 'student' as UserRole, password: '', confirm: '', terms: false },
})

const [fullName, fullNameAttrs] = defineField('fullName')
const [email, emailAttrs] = defineField('email')
const [role, roleAttrs] = defineField('role')
const [password, passwordAttrs] = defineField('password')
const [confirm, confirmAttrs] = defineField('confirm')
const [terms, termsAttrs] = defineField('terms')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  const { error } = await auth.signUp(values.email, values.password, values.fullName, values.role)
  loading.value = false
  if (error) {
    toast.error("Inscription impossible", error.message)
    return
  }
  toast.success('Compte créé', 'Bienvenue sur CampusHub !')
  router.push('/dashboard')
})
</script>

<template>
  <div class="space-y-7">
    <div class="space-y-2 text-center lg:text-left">
      <h1 class="font-display text-3xl font-bold tracking-tight">Créer un compte</h1>
      <p class="text-sm text-muted-foreground">Rejoignez CampusHub en moins de 30 secondes.</p>
    </div>

    <form class="space-y-4" @submit.prevent="onSubmit">
      <FormField label="Nom complet" required for="fullName" :error="errors.fullName">
        <div class="relative">
          <User class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="fullName" v-model="fullName" v-bind="fullNameAttrs" placeholder="Aminata Diallo" class="pl-10" :error="!!errors.fullName" />
        </div>
      </FormField>

      <FormField label="Email" required for="email" :error="errors.email">
        <div class="relative">
          <Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" placeholder="vous@univ.edu" class="pl-10" :error="!!errors.email" />
        </div>
      </FormField>

      <FormField label="Je suis" required for="role" :error="errors.role">
        <Select
          id="role"
          :model-value="role ?? ''"
          @update:model-value="(v) => (role = v as UserRole)"
          v-bind="roleAttrs"
          :options="[
            { value: 'student', label: 'Étudiant' },
            { value: 'teacher', label: 'Enseignant' },
            { value: 'administration', label: 'Administration' },
            { value: 'accountant', label: 'Comptable' },
          ]"
        />
      </FormField>

      <FormField label="Mot de passe" required for="password" :error="errors.password" hint="8+ caractères, 1 majuscule, 1 chiffre">
        <div class="relative">
          <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="password" v-model="password" v-bind="passwordAttrs" type="password" placeholder="••••••••" class="pl-10" :error="!!errors.password" />
        </div>
      </FormField>

      <FormField label="Confirmer le mot de passe" required for="confirm" :error="errors.confirm">
        <div class="relative">
          <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="confirm" v-model="confirm" v-bind="confirmAttrs" type="password" placeholder="••••••••" class="pl-10" :error="!!errors.confirm" />
        </div>
      </FormField>

      <label class="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground">
        <input type="checkbox" :checked="!!terms" v-bind="termsAttrs" @change="terms = ($event.target as HTMLInputElement).checked" class="mt-0.5 h-4 w-4 rounded border-border accent-primary" />
        <span>
          J'accepte les
          <a href="#" class="text-primary hover:underline">conditions d'utilisation</a>
          et la
          <a href="#" class="text-primary hover:underline">politique de confidentialité</a>.
        </span>
      </label>
      <p v-if="errors.terms" class="-mt-2 text-xs font-medium text-destructive">{{ errors.terms }}</p>

      <Button type="submit" variant="premium" size="lg" :loading="loading" class="w-full">
        Créer mon compte
        <ArrowRight class="h-4 w-4" />
      </Button>
    </form>

    <p class="text-center text-sm text-muted-foreground">
      Déjà inscrit ?
      <RouterLink to="/auth/login" class="ml-1 font-semibold text-primary hover:underline">Se connecter</RouterLink>
    </p>
  </div>
</template>

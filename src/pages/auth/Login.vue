<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToast()

const showPassword = ref(false)
const loading = ref(false)

const schema = toTypedSchema(
  z.object({
    email: z.string().min(1, 'Email requis').email('Email invalide'),
    password: z.string().min(6, 'Au moins 6 caractères'),
  })
)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: { email: '', password: '' },
})

const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  const { error } = await auth.signIn(values.email, values.password)
  loading.value = false
  if (error) {
    toast.error('Connexion impossible', error.message)
    return
  }
  toast.success('Bienvenue !', `Heureux de vous revoir, ${auth.profile?.full_name ?? ''}`)
  const redirect = (route.query.redirect as string) || '/dashboard'
  router.push(redirect)
})
</script>

<template>
  <div class="space-y-8">
    <div class="space-y-2 text-center lg:text-left">
      <h1 class="font-display text-3xl font-bold tracking-tight">Connexion</h1>
      <p class="text-sm text-muted-foreground">
        Bienvenue. Connectez-vous à votre compte CampusHub.
      </p>
    </div>

    <form class="space-y-4" @submit.prevent="onSubmit">
      <FormField label="Email" required for="email" :error="errors.email">
        <div class="relative">
          <Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            v-model="email"
            v-bind="emailAttrs"
            type="email"
            placeholder="vous@campushub.app"
            autocomplete="email"
            class="pl-10"
            :error="!!errors.email"
          />
        </div>
      </FormField>

      <FormField label="Mot de passe" required for="password" :error="errors.password">
        <div class="relative">
          <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            v-model="password"
            v-bind="passwordAttrs"
            :type="showPassword ? 'text' : 'password'"
            placeholder="••••••••"
            autocomplete="current-password"
            class="pl-10 pr-10"
            :error="!!errors.password"
          />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            @click="showPassword = !showPassword"
          >
            <Eye v-if="!showPassword" class="h-4 w-4" />
            <EyeOff v-else class="h-4 w-4" />
          </button>
        </div>
      </FormField>

      <div class="flex items-center justify-between text-sm">
        <label class="flex cursor-pointer items-center gap-2 text-muted-foreground">
          <input type="checkbox" class="h-4 w-4 rounded border-border accent-primary" />
          Se souvenir de moi
        </label>
        <RouterLink to="/auth/forgot" class="font-medium text-primary hover:underline">
          Mot de passe oublié ?
        </RouterLink>
      </div>

      <Button type="submit" variant="premium" size="lg" :loading="loading" class="w-full">
        Se connecter
        <ArrowRight class="h-4 w-4" />
      </Button>
    </form>

    <div class="relative">
      <div class="absolute inset-0 flex items-center">
        <span class="w-full border-t border-border" />
      </div>
      <div class="relative flex justify-center text-xs uppercase">
        <span class="bg-background px-2 text-muted-foreground">ou</span>
      </div>
    </div>

    <p class="text-center text-sm text-muted-foreground">
      Pas encore de compte ?
      <RouterLink to="/auth/signup" class="ml-1 font-semibold text-primary hover:underline">
        Créer un compte
      </RouterLink>
    </p>
  </div>
</template>

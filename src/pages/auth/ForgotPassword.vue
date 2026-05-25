<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import { Mail, ArrowLeft, MailCheck } from 'lucide-vue-next'

const auth = useAuthStore()
const toast = useToast()
const loading = ref(false)
const sent = ref(false)

const schema = toTypedSchema(z.object({ email: z.string().email('Email invalide') }))
const { defineField, handleSubmit, errors } = useForm({ validationSchema: schema, initialValues: { email: '' } })
const [email, emailAttrs] = defineField('email')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  const { error } = await auth.resetPassword(values.email)
  loading.value = false
  if (error) {
    toast.error('Erreur', error.message)
    return
  }
  sent.value = true
  toast.success('Email envoyé', 'Vérifiez votre boîte de réception.')
})
</script>

<template>
  <div class="space-y-7">
    <RouterLink to="/auth/login" class="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft class="h-4 w-4" />
      Retour à la connexion
    </RouterLink>

    <div v-if="!sent" class="space-y-2">
      <h1 class="font-display text-3xl font-bold tracking-tight">Mot de passe oublié ?</h1>
      <p class="text-sm text-muted-foreground">Entrez votre email, nous vous enverrons un lien de réinitialisation.</p>
    </div>

    <div v-if="sent" class="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/40 dark:bg-emerald-950/30">
      <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/40">
        <MailCheck class="h-6 w-6 text-emerald-700 dark:text-emerald-300" />
      </div>
      <p class="mt-3 font-semibold text-emerald-900 dark:text-emerald-100">Email envoyé !</p>
      <p class="mt-1 text-sm text-emerald-800/80 dark:text-emerald-200/80">Suivez le lien reçu par email pour réinitialiser votre mot de passe.</p>
    </div>

    <form v-else class="space-y-4" @submit.prevent="onSubmit">
      <FormField label="Email" required for="email" :error="errors.email">
        <div class="relative">
          <Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" placeholder="vous@univ.edu" class="pl-10" :error="!!errors.email" />
        </div>
      </FormField>
      <Button type="submit" variant="premium" size="lg" :loading="loading" class="w-full">
        Envoyer le lien
      </Button>
    </form>
  </div>
</template>

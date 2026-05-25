<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import FormField from '@/components/ui/FormField.vue'
import { Lock } from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()
const toast = useToast()
const loading = ref(false)

const schema = toTypedSchema(
  z
    .object({
      password: z.string().min(8, 'Au moins 8 caractères').regex(/[A-Z]/, 'Une majuscule requise').regex(/[0-9]/, 'Un chiffre requis'),
      confirm: z.string(),
    })
    .refine((d) => d.password === d.confirm, { message: 'Les mots de passe ne correspondent pas', path: ['confirm'] })
)

const { defineField, handleSubmit, errors } = useForm({ validationSchema: schema, initialValues: { password: '', confirm: '' } })
const [password, passwordAttrs] = defineField('password')
const [confirm, confirmAttrs] = defineField('confirm')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  const { error } = await auth.updatePassword(values.password)
  loading.value = false
  if (error) {
    toast.error('Erreur', error.message)
    return
  }
  toast.success('Mot de passe mis à jour')
  router.push('/auth/login')
})
</script>

<template>
  <div class="space-y-7">
    <div class="space-y-2">
      <h1 class="font-display text-3xl font-bold tracking-tight">Nouveau mot de passe</h1>
      <p class="text-sm text-muted-foreground">Choisissez un mot de passe fort que vous n'utilisez pas ailleurs.</p>
    </div>

    <form class="space-y-4" @submit.prevent="onSubmit">
      <FormField label="Nouveau mot de passe" required for="password" :error="errors.password" hint="8+ caractères, 1 majuscule, 1 chiffre">
        <div class="relative">
          <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="password" v-model="password" v-bind="passwordAttrs" type="password" placeholder="••••••••" class="pl-10" :error="!!errors.password" />
        </div>
      </FormField>

      <FormField label="Confirmer" required for="confirm" :error="errors.confirm">
        <div class="relative">
          <Lock class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input id="confirm" v-model="confirm" v-bind="confirmAttrs" type="password" placeholder="••••••••" class="pl-10" :error="!!errors.confirm" />
        </div>
      </FormField>

      <Button type="submit" variant="premium" size="lg" :loading="loading" class="w-full">
        Mettre à jour
      </Button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { ArrowLeft, Save, UserPlus } from 'lucide-vue-next'

import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Textarea from '@/components/ui/Textarea.vue'
import FormField from '@/components/ui/FormField.vue'
import Avatar from '@/components/ui/Avatar.vue'

import { createStudent, updateStudent, getStudent } from '@/api/students'
import { listClasses } from '@/api/classes'
import { generateMatricule } from '@/lib/utils'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const isEdit = !!route.params.id
const loading = ref(false)

// Load real classes from Supabase (or mock fallback)
const { data: classesData } = useQuery({
  queryKey: ['classes'],
  queryFn: () => listClasses(),
})

const classOptions = computed(() =>
  (classesData.value ?? []).map((c) => ({ value: c.id, label: c.name }))
)

const schema = toTypedSchema(
  z.object({
    first_name: z.string().min(1, 'Prénom requis'),
    last_name: z.string().min(1, 'Nom requis'),
    matricule: z.string().min(1, 'Matricule requis'),
    date_of_birth: z.string().optional().or(z.literal('')),
    gender: z.enum(['male', 'female', 'other']).optional().or(z.literal('')),
    nationality: z.string().optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    emergency_contact: z.string().optional().or(z.literal('')),
    class_id: z.string().uuid('Sélectionnez une classe valide').optional().or(z.literal('')),
    status: z.enum(['active', 'suspended', 'graduated', 'dropped']),
  })
)

const { defineField, handleSubmit, errors, values, setValues } = useForm({
  validationSchema: schema,
  initialValues: {
    first_name: '',
    last_name: '',
    matricule: generateMatricule(),
    date_of_birth: '',
    gender: '',
    nationality: '',
    phone: '',
    address: '',
    emergency_contact: '',
    class_id: '',
    status: 'active',
  },
})

const [first_name, fn] = defineField('first_name')
const [last_name, ln] = defineField('last_name')
const [matricule, mat] = defineField('matricule')
const [date_of_birth, dob] = defineField('date_of_birth')
const [gender, gen] = defineField('gender')
const [nationality, nat] = defineField('nationality')
const [phone, ph] = defineField('phone')
const [address, addr] = defineField('address')
const [emergency_contact, ec] = defineField('emergency_contact')
const [class_id, cls] = defineField('class_id')
const [status, st] = defineField('status')

onMounted(async () => {
  if (isEdit) {
    try {
      const s = await getStudent(route.params.id as string)
      setValues({
        first_name: s.first_name,
        last_name: s.last_name,
        matricule: s.matricule,
        date_of_birth: s.date_of_birth ?? '',
        gender: (s.gender as 'male' | 'female' | 'other') ?? '',
        nationality: s.nationality ?? '',
        phone: s.phone ?? '',
        address: s.address ?? '',
        emergency_contact: s.emergency_contact ?? '',
        class_id: s.class_id ?? '',
        status: s.status,
      })
    } catch (e) {
      toast.error('Chargement échoué', (e as Error).message)
      router.push('/students')
    }
  }
})

const onSubmit = handleSubmit(async (v) => {
  loading.value = true
  try {
    // Build a clean payload: only real columns, never empty strings on
    // typed columns (uuid/date/enum).
    const payload = {
      first_name: v.first_name,
      last_name: v.last_name,
      matricule: v.matricule,
      date_of_birth: v.date_of_birth || null,
      gender: v.gender || null,
      nationality: v.nationality || null,
      phone: v.phone || null,
      address: v.address || null,
      emergency_contact: v.emergency_contact || null,
      class_id: v.class_id || null,
      status: v.status,
    }
    if (isEdit) {
      await updateStudent(route.params.id as string, payload)
      toast.success('Étudiant mis à jour')
    } else {
      await createStudent(payload)
      toast.success('Étudiant créé', `${v.first_name} ${v.last_name} a été ajouté.`)
    }
    router.push('/students')
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <Button variant="ghost" size="sm" class="mb-4" @click="router.push('/students')">
      <ArrowLeft class="h-4 w-4" />
      Retour
    </Button>

    <PageHeader
      :title="isEdit ? 'Modifier un étudiant' : 'Nouvel étudiant'"
      :description="isEdit ? 'Mettez à jour les informations.' : 'Renseignez les informations du nouvel étudiant.'"
    />

    <form class="grid gap-4 lg:grid-cols-3" @submit.prevent="onSubmit">
      <!-- Avatar / preview -->
      <Card class="lg:col-span-1">
        <CardContent class="flex flex-col items-center gap-4 py-8">
          <Avatar :name="`${values.first_name} ${values.last_name}`" size="xl" />
          <div class="text-center">
            <p class="font-semibold">{{ values.first_name || 'Prénom' }} {{ values.last_name || 'Nom' }}</p>
            <code class="mt-1 inline-block rounded bg-muted/60 px-2 py-0.5 text-xs">{{ values.matricule }}</code>
          </div>
          <Button type="button" variant="outline" size="sm">Changer la photo</Button>
        </CardContent>
      </Card>

      <!-- Form fields -->
      <Card class="lg:col-span-2">
        <CardContent class="space-y-5 p-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="Prénom" required :error="errors.first_name">
              <Input v-model="first_name" v-bind="fn" placeholder="Aïcha" :error="!!errors.first_name" />
            </FormField>
            <FormField label="Nom" required :error="errors.last_name">
              <Input v-model="last_name" v-bind="ln" placeholder="Diallo" :error="!!errors.last_name" />
            </FormField>
            <FormField label="Matricule" required :error="errors.matricule">
              <Input v-model="matricule" v-bind="mat" :error="!!errors.matricule" />
            </FormField>
            <FormField label="Date de naissance">
              <Input v-model="date_of_birth" v-bind="dob" type="date" />
            </FormField>
            <FormField label="Genre">
              <Select
                :model-value="gender ?? ''"
                @update:model-value="(v) => (gender = v as 'male' | 'female' | 'other' | '')"
                v-bind="gen"
                :options="[
                  { value: '', label: 'Sélectionner…' },
                  { value: 'female', label: 'Féminin' },
                  { value: 'male', label: 'Masculin' },
                  { value: 'other', label: 'Autre' },
                ]"
              />
            </FormField>
            <FormField label="Nationalité">
              <Input v-model="nationality" v-bind="nat" placeholder="Sénégal" />
            </FormField>
            <FormField label="Téléphone">
              <Input v-model="phone" v-bind="ph" placeholder="+221 77 123 45 67" />
            </FormField>
            <FormField label="Contact d'urgence">
              <Input v-model="emergency_contact" v-bind="ec" placeholder="Nom + téléphone" />
            </FormField>
            <FormField label="Classe" :error="errors.class_id">
              <Select
                v-model="class_id"
                v-bind="cls"
                :options="[{ value: '', label: 'Sélectionner…' }, ...classOptions]"
                :error="!!errors.class_id"
              />
            </FormField>
            <FormField label="Statut" required>
              <Select
                :model-value="status ?? 'active'"
                @update:model-value="(v) => (status = v as 'active' | 'suspended' | 'graduated' | 'dropped')"
                v-bind="st"
                :options="[
                  { value: 'active', label: 'Actif' },
                  { value: 'suspended', label: 'Suspendu' },
                  { value: 'graduated', label: 'Diplômé' },
                  { value: 'dropped', label: 'Abandon' },
                ]"
              />
            </FormField>
          </div>

          <FormField label="Adresse">
            <Textarea v-model="address" v-bind="addr" rows="3" placeholder="Dakar, Sénégal" />
          </FormField>

          <div class="flex items-center justify-end gap-2 border-t border-border/60 pt-4">
            <Button type="button" variant="outline" @click="router.push('/students')">Annuler</Button>
            <Button type="submit" variant="premium" :loading="loading">
              <Save v-if="isEdit" class="h-4 w-4" />
              <UserPlus v-else class="h-4 w-4" />
              {{ isEdit ? 'Enregistrer' : "Créer l'étudiant" }}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  </div>
</template>

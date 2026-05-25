<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import {
  Plus,
  Search,
  Download,
  Filter,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  Users as UsersIcon,
} from 'lucide-vue-next'

import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Select from '@/components/ui/Select.vue'
import DataTable, { type Column } from '@/components/ui/DataTable.vue'
import DropdownMenu from '@/components/ui/DropdownMenu.vue'
import DropdownItem from '@/components/ui/DropdownItem.vue'

import { listStudents } from '@/api/students'
import { listClasses } from '@/api/classes'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/composables/useToast'
import type { Student } from '@/types/database'

const router = useRouter()
const toast = useToast()

const search = ref('')
const debouncedSearch = ref('')
const page = ref(1)
const pageSize = 10
const classFilter = ref<string>('')
const statusFilter = ref<string>('')

const setDebounced = useDebounceFn((v: string) => {
  debouncedSearch.value = v
  page.value = 1
}, 300)
watch(search, setDebounced)
watch([classFilter, statusFilter], () => (page.value = 1))

const queryKey = computed(() => ['students', debouncedSearch.value, classFilter.value, statusFilter.value, page.value])
const { data, isLoading } = useQuery({
  queryKey,
  queryFn: () =>
    listStudents({
      page: page.value,
      pageSize,
      search: debouncedSearch.value,
      classId: classFilter.value || null,
      status: statusFilter.value || null,
    }),
})

const rows = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.total ?? 0)

const columns: Column<Student>[] = [
  { key: 'student', label: 'Étudiant' },
  { key: 'matricule', label: 'Matricule' },
  { key: 'class', label: 'Classe' },
  { key: 'enrollment_date', label: 'Inscription' },
  { key: 'status', label: 'Statut', align: 'center' },
  { key: 'actions', label: '', align: 'right', width: '56px' },
]

function statusVariant(s: string) {
  return ({ active: 'success', graduated: 'info', suspended: 'warning', dropped: 'danger' } as const)[s] || 'secondary'
}

function statusLabel(s: string) {
  return { active: 'Actif', graduated: 'Diplômé', suspended: 'Suspendu', dropped: 'Abandon' }[s as string] || s
}

function onRowClick(row: Student) {
  router.push(`/students/${row.id}`)
}

function onExport() {
  toast.info('Export CSV', 'Export généré (simulé en mode démo)')
}

const { data: classesData } = useQuery({
  queryKey: ['classes'],
  queryFn: () => listClasses(),
})

const classOptions = computed(() => [
  { value: '', label: 'Toutes les classes' },
  ...(classesData.value ?? []).map((c) => ({ value: c.id, label: c.name })),
])

const statusOptions = [
  { value: '', label: 'Tous statuts' },
  { value: 'active', label: 'Actif' },
  { value: 'suspended', label: 'Suspendu' },
  { value: 'graduated', label: 'Diplômé' },
  { value: 'dropped', label: 'Abandon' },
]
</script>

<template>
  <div>
    <PageHeader title="Étudiants" description="Gérez les étudiants de votre établissement.">
      <template #actions>
        <Button variant="outline" @click="onExport">
          <Download class="h-4 w-4" />
          Exporter
        </Button>
        <Button variant="premium" @click="router.push('/students/new')">
          <Plus class="h-4 w-4" />
          Nouvel étudiant
        </Button>
      </template>
    </PageHeader>

    <!-- Filters -->
    <Card class="mb-4 p-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input v-model="search" placeholder="Rechercher par nom, prénom ou matricule…" class="pl-10" />
        </div>
        <Select v-model="classFilter" :options="classOptions" class="sm:w-56" />
        <Select v-model="statusFilter" :options="statusOptions" class="sm:w-44" />
        <Button variant="outline">
          <Filter class="h-4 w-4" />
          Filtres
        </Button>
      </div>
    </Card>

    <DataTable
      :columns="columns"
      :rows="rows"
      :loading="isLoading"
      :page="page"
      :page-size="pageSize"
      :total="total"
      :row-key="(r) => r.id"
      empty-title="Aucun étudiant"
      empty-description="Ajoutez votre premier étudiant pour commencer."
      @row-click="onRowClick"
      @update:page="page = $event"
    >
      <template #cell-student="{ row }">
        <div class="flex items-center gap-3">
          <Avatar :name="`${row.first_name} ${row.last_name}`" size="sm" />
          <div class="min-w-0">
            <p class="truncate text-sm font-medium">{{ row.first_name }} {{ row.last_name }}</p>
            <p class="text-xs text-muted-foreground">{{ row.nationality }}</p>
          </div>
        </div>
      </template>

      <template #cell-matricule="{ row }">
        <code class="rounded bg-muted/60 px-1.5 py-0.5 text-xs">{{ row.matricule }}</code>
      </template>

      <template #cell-class="{ row }">
        <span v-if="row.class" class="text-sm">{{ row.class.name }}</span>
        <span v-else class="text-sm text-muted-foreground">—</span>
      </template>

      <template #cell-enrollment_date="{ row }">
        <span class="text-sm text-muted-foreground">{{ formatDate(row.enrollment_date) }}</span>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="statusVariant(row.status)">{{ statusLabel(row.status) }}</Badge>
      </template>

      <template #cell-actions="{ row }">
        <DropdownMenu>
          <template #trigger>
            <button class="rounded-lg p-1.5 hover:bg-accent" @click.stop>
              <MoreHorizontal class="h-4 w-4" />
            </button>
          </template>
          <DropdownItem @select="router.push(`/students/${row.id}`)">
            <Eye class="h-4 w-4" /> Voir détails
          </DropdownItem>
          <DropdownItem @select="router.push(`/students/${row.id}/edit`)">
            <Edit2 class="h-4 w-4" /> Modifier
          </DropdownItem>
          <DropdownItem variant="separator" />
          <DropdownItem variant="destructive">
            <Trash2 class="h-4 w-4" /> Supprimer
          </DropdownItem>
        </DropdownMenu>
      </template>
    </DataTable>
  </div>
</template>

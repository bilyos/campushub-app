<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import { Plus, Download, Wallet, CheckCircle2, Clock, AlertCircle, Search } from 'lucide-vue-next'

import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Dialog from '@/components/ui/Dialog.vue'
import FormField from '@/components/ui/FormField.vue'
import StudentPicker from '@/components/ui/StudentPicker.vue'
import DataTable, { type Column } from '@/components/ui/DataTable.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import RevenueChart from '@/components/dashboard/RevenueChart.vue'

import { listPayments, getFinanceKPIs, createPayment, type PaymentWithStudent } from '@/api/payments'
import { getRevenueByMonth } from '@/api/dashboard'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useToast } from '@/composables/useToast'
import type { PaymentStatus, PaymentMethod } from '@/types/database'

const toast = useToast()
const qc = useQueryClient()

const search = ref('')
const debouncedSearch = ref('')
const setDebounced = useDebounceFn((v: string) => (debouncedSearch.value = v), 300)
const onSearch = (v: string) => {
  search.value = v
  setDebounced(v)
}
const statusFilter = ref('')

const { data: rows, isLoading } = useQuery({
  queryKey: computed(() => ['payments', debouncedSearch.value, statusFilter.value]),
  queryFn: () => listPayments({ search: debouncedSearch.value, status: statusFilter.value || null }),
})

const { data: kpis } = useQuery({ queryKey: ['payments.kpis'], queryFn: getFinanceKPIs })
const { data: revenue } = useQuery({ queryKey: ['payments.revenue'], queryFn: getRevenueByMonth })
const revenueSeries = computed(() => (revenue.value ?? []).map((r) => r.total))

const columns: Column<PaymentWithStudent>[] = [
  { key: 'invoice', label: 'Facture' },
  { key: 'student', label: 'Étudiant' },
  { key: 'amount', label: 'Montant', align: 'right' },
  { key: 'due_date', label: 'Échéance' },
  { key: 'status', label: 'Statut', align: 'center' },
  { key: 'actions', label: '', align: 'right' },
]

function downloadReceipt(_id: string) {
  toast.success('Reçu téléchargé', 'PDF généré (simulé).')
}

// ---- Create dialog ----
const open = ref(false)
const submitting = ref(false)
const nextInvoiceNumber = () => `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`
const form = ref({
  student_id: '',
  invoice_number: nextInvoiceNumber(),
  description: 'Frais de scolarité',
  amount: 350000,
  amount_paid: 0,
  currency: 'XOF',
  due_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  status: 'pending' as PaymentStatus,
  method: '' as PaymentMethod | '',
  academic_year: '2025-2026',
})

function resetForm() {
  form.value = {
    student_id: '',
    invoice_number: nextInvoiceNumber(),
    description: 'Frais de scolarité',
    amount: 350000,
    amount_paid: 0,
    currency: 'XOF',
    due_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    status: 'pending',
    method: '',
    academic_year: '2025-2026',
  }
}

async function submit() {
  if (!form.value.student_id) return toast.error('Étudiant requis')
  if (!form.value.amount || form.value.amount <= 0) return toast.error('Montant invalide')

  submitting.value = true
  try {
    const isPaid = form.value.amount_paid >= form.value.amount
    const isPartial = form.value.amount_paid > 0 && form.value.amount_paid < form.value.amount
    const computedStatus: PaymentStatus = isPaid ? 'paid' : isPartial ? 'partial' : form.value.status
    await createPayment({
      student_id: form.value.student_id,
      invoice_number: form.value.invoice_number,
      description: form.value.description,
      amount: Number(form.value.amount),
      amount_paid: Number(form.value.amount_paid),
      currency: form.value.currency,
      due_date: form.value.due_date,
      paid_at: isPaid ? new Date().toISOString() : null,
      status: computedStatus,
      method: (form.value.method || null) as PaymentMethod | null,
      academic_year: form.value.academic_year,
    })
    toast.success('Paiement enregistré', form.value.invoice_number)
    open.value = false
    resetForm()
    qc.invalidateQueries({ queryKey: ['payments'] })
    qc.invalidateQueries({ queryKey: ['payments.kpis'] })
    qc.invalidateQueries({ queryKey: ['payments.revenue'] })
  } catch (e) {
    toast.error('Erreur', (e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader title="Paiements" description="Suivez les frais de scolarité et générez des reçus.">
      <template #actions>
        <Button variant="outline"><Download class="h-4 w-4" />Exporter Excel</Button>
        <Button variant="premium" @click="open = true"><Plus class="h-4 w-4" />Nouveau paiement</Button>
      </template>
    </PageHeader>

    <div class="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Encaissé" :value="formatCurrency(kpis?.totalCollected ?? 0)" tone="success" :icon="Wallet" />
      <StatCard label="À recouvrer" :value="formatCurrency(kpis?.totalOutstanding ?? 0)" tone="warning" :icon="Clock" />
      <StatCard label="Paiements reçus" :value="kpis?.paidCount ?? 0" tone="info" :icon="CheckCircle2" />
      <StatCard label="En retard" :value="kpis?.overdueCount ?? 0" tone="danger" :icon="AlertCircle" />
    </div>

    <Card class="mb-4">
      <CardHeader>
        <CardTitle>Évolution des encaissements</CardTitle>
        <CardDescription>Encaissements par mois (millions XOF)</CardDescription>
      </CardHeader>
      <CardContent><RevenueChart :series="revenueSeries" /></CardContent>
    </Card>

    <Card class="mb-4 p-4">
      <div class="flex flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input :model-value="search" @update:model-value="(v) => onSearch(String(v))" placeholder="Rechercher facture, étudiant…" class="pl-10" />
        </div>
        <Select
          v-model="statusFilter"
          :options="[
            { value: '', label: 'Tous statuts' },
            { value: 'paid', label: 'Payé' },
            { value: 'pending', label: 'En attente' },
            { value: 'partial', label: 'Partiel' },
            { value: 'overdue', label: 'En retard' },
          ]"
          class="sm:w-48"
        />
      </div>
    </Card>

    <DataTable
      :columns="columns"
      :rows="rows ?? []"
      :loading="isLoading"
      :row-key="(r) => r.id"
      empty-title="Aucun paiement"
      empty-description="Aucun paiement n'a été enregistré."
    >
      <template #cell-invoice="{ row }">
        <div>
          <code class="rounded bg-muted/60 px-1.5 py-0.5 text-xs">{{ row.invoice_number }}</code>
          <p class="mt-0.5 text-xs text-muted-foreground">{{ row.description }}</p>
        </div>
      </template>
      <template #cell-student="{ row }">
        <div class="flex items-center gap-3">
          <Avatar :name="`${row.student?.first_name ?? ''} ${row.student?.last_name ?? ''}`" size="sm" />
          <div>
            <p class="text-sm font-medium">{{ row.student?.first_name }} {{ row.student?.last_name }}</p>
            <p class="text-xs text-muted-foreground">{{ row.student?.matricule }}</p>
          </div>
        </div>
      </template>
      <template #cell-amount="{ row }">
        <p class="font-semibold">{{ formatCurrency(row.amount_paid, row.currency) }}</p>
        <p class="text-xs text-muted-foreground">sur {{ formatCurrency(row.amount, row.currency) }}</p>
      </template>
      <template #cell-due_date="{ row }">{{ formatDate(row.due_date) }}</template>
      <template #cell-status="{ row }">
        <Badge :variant="row.status === 'paid' ? 'success' : row.status === 'overdue' ? 'danger' : row.status === 'partial' ? 'info' : 'warning'">
          {{ ({ paid: 'Payé', pending: 'En attente', partial: 'Partiel', overdue: 'En retard', cancelled: 'Annulé' } as Record<string, string>)[row.status] }}
        </Badge>
      </template>
      <template #cell-actions="{ row }">
        <Button size="sm" variant="ghost" @click.stop="downloadReceipt(row.id)">Reçu</Button>
      </template>
    </DataTable>

    <Dialog v-model:open="open" title="Nouveau paiement" description="Créez une facture ou enregistrez un paiement.">
      <div class="space-y-4">
        <FormField label="Étudiant" required>
          <StudentPicker v-model="form.student_id" />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-2">
          <FormField label="N° facture" required>
            <Input v-model="form.invoice_number" />
          </FormField>
          <FormField label="Année académique">
            <Input v-model="form.academic_year" />
          </FormField>
        </div>
        <FormField label="Description" required>
          <Input v-model="form.description" placeholder="Frais de scolarité, inscription…" />
        </FormField>
        <div class="grid gap-3 sm:grid-cols-3">
          <FormField label="Montant total" required>
            <Input v-model.number="form.amount" type="number" min="0" />
          </FormField>
          <FormField label="Déjà payé">
            <Input v-model.number="form.amount_paid" type="number" min="0" />
          </FormField>
          <FormField label="Devise">
            <Select
              v-model="form.currency"
              :options="[
                { value: 'XOF', label: 'XOF (CFA)' },
                { value: 'EUR', label: 'EUR' },
                { value: 'USD', label: 'USD' },
              ]"
            />
          </FormField>
        </div>
        <div class="grid gap-3 sm:grid-cols-3">
          <FormField label="Échéance">
            <Input v-model="form.due_date" type="date" />
          </FormField>
          <FormField label="Statut">
            <Select
              :model-value="form.status"
              @update:model-value="(v) => (form.status = v as PaymentStatus)"
              :options="[
                { value: 'pending', label: 'En attente' },
                { value: 'partial', label: 'Partiel' },
                { value: 'paid', label: 'Payé' },
                { value: 'overdue', label: 'En retard' },
                { value: 'cancelled', label: 'Annulé' },
              ]"
            />
          </FormField>
          <FormField label="Méthode">
            <Select
              :model-value="form.method ?? ''"
              @update:model-value="(v) => (form.method = (v || '') as PaymentMethod | '')"
              :options="[
                { value: '', label: '—' },
                { value: 'cash', label: 'Espèces' },
                { value: 'mobile_money', label: 'Mobile Money' },
                { value: 'bank_transfer', label: 'Virement' },
                { value: 'card', label: 'Carte' },
                { value: 'check', label: 'Chèque' },
              ]"
            />
          </FormField>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="outline" @click="open = false">Annuler</Button>
          <Button variant="premium" :loading="submitting" @click="submit">Enregistrer</Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

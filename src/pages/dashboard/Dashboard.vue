<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { Users, GraduationCap, Wallet, CalendarX2, ArrowRight } from 'lucide-vue-next'
import PageHeader from '@/components/ui/PageHeader.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import RevenueChart from '@/components/dashboard/RevenueChart.vue'
import DistributionChart from '@/components/dashboard/DistributionChart.vue'
import RecentActivity from '@/components/dashboard/RecentActivity.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

import { useAuthStore } from '@/stores/auth'
import { listStudents } from '@/api/students'
import { listAnnouncements } from '@/api/announcements'
import { getDashboardKPIs, getDepartmentDistribution, getRevenueByMonth } from '@/api/dashboard'
import { formatCurrency, fromNow } from '@/lib/utils'

const auth = useAuthStore()

const { data: kpis } = useQuery({ queryKey: ['dashboard.kpis'], queryFn: getDashboardKPIs })
const { data: distribution } = useQuery({ queryKey: ['dashboard.dist'], queryFn: getDepartmentDistribution })
const { data: revenue } = useQuery({ queryKey: ['dashboard.revenue'], queryFn: getRevenueByMonth })
const { data: topStudentsData } = useQuery({
  queryKey: ['dashboard.top-students'],
  queryFn: () => listStudents({ pageSize: 5, page: 1 }),
})
const { data: announcementsData } = useQuery({
  queryKey: ['dashboard.announcements'],
  queryFn: listAnnouncements,
})

const topStudents = computed(() => topStudentsData.value?.data ?? [])
const announcements = computed(() => (announcementsData.value ?? []).slice(0, 3))

const revenueSeries = computed(() => (revenue.value ?? []).map((r) => r.total))
const distributionSeries = computed(() => (distribution.value ?? []).map((d) => d.count))
const distributionLabels = computed(() => (distribution.value ?? []).map((d) => d.label))

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'Bonjour'
  if (h < 18) return 'Bon après-midi'
  return 'Bonsoir'
})

const firstName = computed(() => auth.profile?.full_name?.split(' ')[0] ?? '')
</script>

<template>
  <div class="space-y-6">
    <!-- Greeting hero -->
    <div class="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-6 text-white shadow-premium sm:p-8">
      <div class="absolute inset-0 grid-bg opacity-15" />
      <div class="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />
      <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-emerald-100/80">{{ greeting }}, {{ firstName }} 👋</p>
          <h1 class="mt-1 font-display text-3xl font-bold tracking-tight">Tableau de bord CampusHub</h1>
          <p class="mt-2 max-w-xl text-sm text-emerald-50/80">
            Vue d'ensemble de votre établissement : étudiants, finances, performances et activités récentes.
          </p>
        </div>
        <div class="flex gap-2">
          <Button variant="secondary" class="bg-white/10 text-white hover:bg-white/20">Exporter</Button>
          <Button variant="secondary" class="bg-white text-primary-700 hover:bg-white/90">
            Nouveau rapport
            <ArrowRight class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>

    <!-- Stats grid -->
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Étudiants actifs" :value="kpis?.studentsTotal ?? 0" :icon="Users" tone="primary" hint="inscrits ce semestre" />
      <StatCard label="Revenus du mois" :value="formatCurrency(kpis?.monthRevenue ?? 0)" :icon="Wallet" tone="success" hint="frais de scolarité" />
      <StatCard label="Taux de réussite" :value="`${kpis?.successRate ?? 0}%`" :icon="GraduationCap" tone="info" hint="moyenne établissement" />
      <StatCard label="Absences" :value="kpis?.weekAbsences ?? 0" :icon="CalendarX2" tone="warning" hint="total cumulé" />
    </div>

    <!-- Charts row -->
    <div class="grid gap-4 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <CardHeader>
          <div class="flex items-start justify-between">
            <div>
              <CardTitle>Évolution des revenus</CardTitle>
              <CardDescription>Frais de scolarité encaissés (par mois)</CardDescription>
            </div>
            <Badge variant="success">en cours</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <RevenueChart :series="revenueSeries" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Répartition par département</CardTitle>
          <CardDescription>Étudiants par filière</CardDescription>
        </CardHeader>
        <CardContent>
          <DistributionChart
            v-if="distributionSeries.length"
            :series="distributionSeries"
            :labels="distributionLabels"
          />
          <EmptyState v-else title="Aucune donnée" description="Ajoutez des étudiants pour voir la répartition." />
        </CardContent>
      </Card>
    </div>

    <!-- Recent rows -->
    <div class="grid gap-4 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <CardHeader>
          <div class="flex items-start justify-between">
            <div>
              <CardTitle>Étudiants récents</CardTitle>
              <CardDescription>Dernières inscriptions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" @click="$router.push('/students')">Voir tout</Button>
          </div>
        </CardHeader>
        <CardContent>
          <ul v-if="topStudents.length" class="divide-y divide-border/60">
            <li v-for="s in topStudents" :key="s.id" class="flex items-center gap-3 py-3">
              <Avatar :name="`${s.first_name} ${s.last_name}`" size="md" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold">{{ s.first_name }} {{ s.last_name }}</p>
                <p class="text-xs text-muted-foreground">{{ s.matricule }} · {{ s.class?.name ?? '—' }}</p>
              </div>
              <Badge :variant="s.status === 'active' ? 'success' : 'warning'">{{ s.status }}</Badge>
            </li>
          </ul>
          <EmptyState v-else title="Aucun étudiant" description="Commencez par ajouter un étudiant." />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activité récente</CardTitle>
          <CardDescription>Évènements récents</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentActivity />
        </CardContent>
      </Card>
    </div>

    <!-- Announcements -->
    <Card>
      <CardHeader>
        <div class="flex items-start justify-between">
          <div>
            <CardTitle>Annonces récentes</CardTitle>
            <CardDescription>Communication interne</CardDescription>
          </div>
          <Button variant="outline" size="sm" @click="$router.push('/announcements')">Nouvelle annonce</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="announcements.length" class="grid gap-4 md:grid-cols-3">
          <article
            v-for="a in announcements"
            :key="a.id"
            class="rounded-xl border border-border/60 bg-card/50 p-4 transition-colors hover:bg-accent/40"
          >
            <div class="mb-2 flex items-center gap-2">
              <Badge :variant="a.priority === 'urgent' ? 'danger' : a.priority === 'high' ? 'warning' : 'info'">
                {{ a.priority }}
              </Badge>
              <span class="text-xs text-muted-foreground">{{ fromNow(a.published_at) }}</span>
            </div>
            <h4 class="text-sm font-semibold leading-snug">{{ a.title }}</h4>
            <p class="mt-1 line-clamp-2 text-xs text-muted-foreground">{{ a.body }}</p>
          </article>
        </div>
        <EmptyState v-else title="Aucune annonce" description="Publiez votre première annonce." />
      </CardContent>
    </Card>
  </div>
</template>

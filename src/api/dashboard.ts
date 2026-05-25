import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockStudents, mockPayments, mockAbsences } from '@/lib/mock'

export interface DashboardKPIs {
  studentsTotal: number
  monthRevenue: number
  weekAbsences: number
  successRate: number
}

export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  if (MOCK_ENABLED) {
    const monthRevenue = mockPayments
      .filter((p) => p.status === 'paid')
      .reduce((s, p) => s + p.amount_paid, 0)
    return {
      studentsTotal: mockStudents.length,
      monthRevenue,
      weekAbsences: mockAbsences.length,
      successRate: 78.5,
    }
  }

  const [studentsRes, payRes, absRes] = await Promise.all([
    supabase.from('students').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('payments').select('amount_paid, paid_at').eq('status', 'paid'),
    supabase.from('absences').select('id', { count: 'exact', head: true }),
  ])

  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const monthRevenue = (payRes.data ?? [])
    .filter((p) => p.paid_at && new Date(p.paid_at) >= monthStart)
    .reduce((s, p) => s + Number((p as { amount_paid: number }).amount_paid || 0), 0)

  return {
    studentsTotal: studentsRes.count ?? 0,
    monthRevenue,
    weekAbsences: absRes.count ?? 0,
    successRate: 78.5,
  }
}

export interface DistributionItem {
  label: string
  count: number
}

export async function getDepartmentDistribution(): Promise<DistributionItem[]> {
  if (MOCK_ENABLED) {
    return [
      { label: 'Informatique', count: 845 },
      { label: 'Gestion', count: 612 },
      { label: 'Communication', count: 380 },
      { label: 'Génie Civil', count: 425 },
      { label: 'Autres', count: 225 },
    ]
  }

  const { data, error } = await supabase
    .from('students')
    .select('class:classes(department:departments(name))')
    .eq('status', 'active')

  if (error) {
    console.error('[getDepartmentDistribution]', error)
    return []
  }

  const counts = new Map<string, number>()
  for (const row of (data ?? []) as Array<{ class: { department: { name: string } | null } | null }>) {
    const name = row.class?.department?.name ?? 'Non assigné'
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return [...counts.entries()].map(([label, count]) => ({ label, count }))
}

export interface MonthlyRevenue {
  label: string
  total: number
}

export async function getRevenueByMonth(): Promise<MonthlyRevenue[]> {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
  if (MOCK_ENABLED) {
    return months.map((m, i) => ({ label: m, total: [12, 19, 15, 25, 32, 28, 35, 42, 38, 45, 52, 48][i] }))
  }
  const year = new Date().getFullYear()
  const { data, error } = await supabase
    .from('payments')
    .select('amount_paid, paid_at')
    .eq('status', 'paid')
    .gte('paid_at', `${year}-01-01`)
    .lte('paid_at', `${year}-12-31`)

  if (error) {
    console.error('[getRevenueByMonth]', error)
    return months.map((m) => ({ label: m, total: 0 }))
  }
  const buckets = new Array(12).fill(0)
  for (const row of (data ?? []) as Array<{ amount_paid: number; paid_at: string | null }>) {
    if (!row.paid_at) continue
    const d = new Date(row.paid_at)
    buckets[d.getMonth()] += Number(row.amount_paid || 0)
  }
  return months.map((m, i) => ({ label: m, total: Math.round(buckets[i] / 1_000_000) })) // millions
}

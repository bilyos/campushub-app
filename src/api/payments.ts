import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockPayments, mockStudents } from '@/lib/mock'
import type { Payment, Student } from '@/types/database'

export type PaymentWithStudent = Payment & {
  student: Pick<Student, 'id' | 'first_name' | 'last_name' | 'matricule'> | null
}

export interface ListPaymentsParams {
  search?: string
  status?: string | null
}

export async function listPayments(params: ListPaymentsParams = {}): Promise<PaymentWithStudent[]> {
  const { search = '', status } = params

  if (MOCK_ENABLED) {
    const map = new Map(mockStudents.map((s) => [s.id, s]))
    let rows: PaymentWithStudent[] = mockPayments.map((p) => {
      const s = map.get(p.student_id)
      return {
        ...p,
        student: s
          ? { id: s.id, first_name: s.first_name, last_name: s.last_name, matricule: s.matricule }
          : null,
      }
    })
    if (status) rows = rows.filter((r) => r.status === status)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (r) =>
          r.invoice_number.toLowerCase().includes(q) ||
          r.student?.first_name.toLowerCase().includes(q) ||
          r.student?.last_name.toLowerCase().includes(q) ||
          r.student?.matricule.toLowerCase().includes(q)
      )
    }
    return rows
  }

  let q = supabase
    .from('payments')
    .select('*, student:students(id, first_name, last_name, matricule)')
    .order('created_at', { ascending: false })

  if (status) q = q.eq('status', status)

  const { data, error } = await q
  if (error) {
    console.error('[listPayments]', error)
    throw new Error(error.message)
  }
  let rows = (data ?? []) as PaymentWithStudent[]
  if (search) {
    const s = search.toLowerCase()
    rows = rows.filter(
      (r) =>
        r.invoice_number.toLowerCase().includes(s) ||
        r.student?.first_name.toLowerCase().includes(s) ||
        r.student?.last_name.toLowerCase().includes(s) ||
        r.student?.matricule.toLowerCase().includes(s)
    )
  }
  return rows
}

export interface FinanceKPIs {
  paidCount: number
  pendingCount: number
  overdueCount: number
  totalCollected: number
  totalOutstanding: number
}

export async function getFinanceKPIs(): Promise<FinanceKPIs> {
  if (MOCK_ENABLED) {
    const paid = mockPayments.filter((p) => p.status === 'paid')
    const pending = mockPayments.filter((p) => p.status === 'pending' || p.status === 'partial')
    const overdue = mockPayments.filter((p) => p.status === 'overdue')
    return {
      paidCount: paid.length,
      pendingCount: pending.length,
      overdueCount: overdue.length,
      totalCollected: paid.reduce((s, p) => s + p.amount_paid, 0),
      totalOutstanding: pending.concat(overdue).reduce((s, p) => s + (p.amount - p.amount_paid), 0),
    }
  }

  const { data, error } = await supabase
    .from('payments')
    .select('amount, amount_paid, status')

  if (error) {
    console.error('[getFinanceKPIs]', error)
    return { paidCount: 0, pendingCount: 0, overdueCount: 0, totalCollected: 0, totalOutstanding: 0 }
  }

  const rows = (data ?? []) as Array<{ amount: number; amount_paid: number; status: string }>
  const paid = rows.filter((r) => r.status === 'paid')
  const pending = rows.filter((r) => r.status === 'pending' || r.status === 'partial')
  const overdue = rows.filter((r) => r.status === 'overdue')
  return {
    paidCount: paid.length,
    pendingCount: pending.length,
    overdueCount: overdue.length,
    totalCollected: paid.reduce((s, r) => s + Number(r.amount_paid || 0), 0),
    totalOutstanding: pending
      .concat(overdue)
      .reduce((s, r) => s + (Number(r.amount || 0) - Number(r.amount_paid || 0)), 0),
  }
}

export async function createPayment(input: Partial<Payment>): Promise<Payment> {
  if (MOCK_ENABLED) {
    const next: Payment = {
      id: `p-${Date.now()}`,
      student_id: input.student_id || '',
      invoice_number: input.invoice_number || `INV-${Date.now()}`,
      description: input.description || '',
      amount: input.amount || 0,
      amount_paid: input.amount_paid || 0,
      currency: input.currency || 'XOF',
      due_date: input.due_date || null,
      paid_at: input.paid_at || null,
      status: input.status || 'pending',
      method: input.method || null,
      transaction_ref: input.transaction_ref || null,
      academic_year: input.academic_year || '2025-2026',
      recorded_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockPayments.unshift(next)
    return next
  }

  const { data, error } = await supabase
    .from('payments')
    .insert(input as never)
    .select()
    .single()

  if (error) {
    console.error('[createPayment]', error)
    throw new Error(error.message)
  }
  return data as Payment
}

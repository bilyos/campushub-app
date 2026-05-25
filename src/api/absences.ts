import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockAbsences, mockStudents } from '@/lib/mock'
import type { Absence, Student } from '@/types/database'

export type AbsenceWithStudent = Absence & {
  student: Pick<Student, 'id' | 'first_name' | 'last_name' | 'matricule'> | null
}

export async function listAbsences(search = ''): Promise<AbsenceWithStudent[]> {
  if (MOCK_ENABLED) {
    const map = new Map(mockStudents.map((s) => [s.id, s]))
    let rows: AbsenceWithStudent[] = mockAbsences.map((a) => {
      const s = map.get(a.student_id)
      return {
        ...a,
        student: s
          ? { id: s.id, first_name: s.first_name, last_name: s.last_name, matricule: s.matricule }
          : null,
      }
    })
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (r) =>
          r.student?.first_name.toLowerCase().includes(q) ||
          r.student?.last_name.toLowerCase().includes(q) ||
          r.student?.matricule.toLowerCase().includes(q)
      )
    }
    return rows
  }

  const { data, error } = await supabase
    .from('absences')
    .select('*, student:students(id, first_name, last_name, matricule)')
    .order('date', { ascending: false })

  if (error) {
    console.error('[listAbsences]', error)
    throw new Error(error.message)
  }
  let rows = (data ?? []) as AbsenceWithStudent[]
  if (search) {
    const q = search.toLowerCase()
    rows = rows.filter(
      (r) =>
        r.student?.first_name.toLowerCase().includes(q) ||
        r.student?.last_name.toLowerCase().includes(q) ||
        r.student?.matricule.toLowerCase().includes(q)
    )
  }
  return rows
}

export interface AbsenceKPIs {
  total: number
  justified: number
  unjustified: number
  late: number
}

export async function getAbsenceKPIs(): Promise<AbsenceKPIs> {
  if (MOCK_ENABLED) {
    const total = mockAbsences.length
    const justified = mockAbsences.filter((a) => a.justified).length
    return {
      total,
      justified,
      unjustified: total - justified,
      late: mockAbsences.filter((a) => a.type === 'late').length,
    }
  }
  const { data, error } = await supabase.from('absences').select('justified, type')
  if (error) {
    console.error('[getAbsenceKPIs]', error)
    return { total: 0, justified: 0, unjustified: 0, late: 0 }
  }
  const rows = (data ?? []) as Array<{ justified: boolean; type: string }>
  const total = rows.length
  const justified = rows.filter((r) => r.justified).length
  return {
    total,
    justified,
    unjustified: total - justified,
    late: rows.filter((r) => r.type === 'late').length,
  }
}

export async function createAbsence(input: Partial<Absence>): Promise<Absence> {
  if (MOCK_ENABLED) {
    const next: Absence = {
      id: `abs-${Date.now()}`,
      student_id: input.student_id || '',
      course_id: input.course_id ?? null,
      date: input.date || new Date().toISOString().slice(0, 10),
      type: input.type || 'absent',
      duration_minutes: input.duration_minutes ?? null,
      justified: input.justified ?? false,
      justification: input.justification ?? null,
      recorded_by: null,
      created_at: new Date().toISOString(),
    }
    mockAbsences.unshift(next)
    return next
  }
  const { data, error } = await supabase.from('absences').insert(input as never).select().single()
  if (error) throw new Error(error.message)
  return data as Absence
}

export async function justifyAbsence(id: string, justification: string): Promise<void> {
  if (MOCK_ENABLED) {
    const a = mockAbsences.find((x) => x.id === id)
    if (a) {
      a.justified = true
      a.justification = justification
    }
    return
  }
  const { error } = await supabase
    .from('absences')
    .update({ justified: true, justification } as never)
    .eq('id', id)
  if (error) throw new Error(error.message)
}

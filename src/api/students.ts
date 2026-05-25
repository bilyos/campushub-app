import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockStudents, mockClasses } from '@/lib/mock'
import type { Student } from '@/types/database'

export interface ListStudentsParams {
  page?: number
  pageSize?: number
  search?: string
  classId?: string | null
  status?: string | null
}

/**
 * Strip empty strings / undefined values from the payload before sending to
 * PostgREST. Postgres rejects empty strings for nullable columns with strict
 * types (uuid, date, enum…), so we convert them to `null`.
 */
function sanitize<T extends Record<string, unknown>>(input: T): Partial<T> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue
    if (typeof v === 'string' && v.trim() === '') out[k] = null
    else out[k] = v
  }
  return out as Partial<T>
}

export async function listStudents(params: ListStudentsParams = {}) {
  const { page = 1, pageSize = 10, search = '', classId, status } = params

  if (MOCK_ENABLED) {
    let rows = [...mockStudents]
    if (search) {
      const s = search.toLowerCase()
      rows = rows.filter(
        (r) =>
          r.first_name.toLowerCase().includes(s) ||
          r.last_name.toLowerCase().includes(s) ||
          r.matricule.toLowerCase().includes(s)
      )
    }
    if (classId) rows = rows.filter((r) => r.class_id === classId)
    if (status) rows = rows.filter((r) => r.status === status)
    const total = rows.length
    const start = (page - 1) * pageSize
    return { data: rows.slice(start, start + pageSize), total }
  }

  let query = supabase
    .from('students')
    .select('*, class:classes(id, name, code)', { count: 'exact' })

  if (search) {
    query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,matricule.ilike.%${search}%`)
  }
  if (classId) query = query.eq('class_id', classId)
  if (status) query = query.eq('status', status)

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, count, error } = await query.order('created_at', { ascending: false }).range(from, to)
  if (error) throw error
  return { data: (data ?? []) as Student[], total: count ?? 0 }
}

export async function getStudent(id: string) {
  if (MOCK_ENABLED) {
    const s = mockStudents.find((x) => x.id === id)
    if (!s) throw new Error('Étudiant introuvable')
    return s
  }
  const { data, error } = await supabase
    .from('students')
    .select('*, class:classes(id, name, code)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Student
}

export async function createStudent(input: Partial<Student>) {
  if (MOCK_ENABLED) {
    const cls = mockClasses.find((c) => c.id === input.class_id)
    const seq = mockStudents.length + 1
    const next: Student = {
      id: `s${Date.now()}`,
      profile_id: null,
      matricule: input.matricule || `CH-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`,
      first_name: input.first_name || '',
      last_name: input.last_name || '',
      date_of_birth: input.date_of_birth || null,
      gender: input.gender ?? null,
      nationality: input.nationality ?? null,
      address: input.address ?? null,
      phone: input.phone ?? null,
      emergency_contact: input.emergency_contact ?? null,
      class_id: input.class_id ?? null,
      enrollment_date: input.enrollment_date || new Date().toISOString().slice(0, 10),
      status: input.status || 'active',
      avatar_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      class: cls ? { id: cls.id, name: cls.name, code: cls.code } : null,
    }
    mockStudents.unshift(next)
    return next
  }

  // Remove the joined `class` field if present (not a real column)
  const { class: _c, id: _id, created_at: _ca, updated_at: _ua, ...rest } = input as Student
  const payload = sanitize(rest as Record<string, unknown>)

  const { data, error } = await supabase
    .from('students')
    .insert(payload as never)
    .select('*, class:classes(id, name, code)')
    .single()

  if (error) {
    // eslint-disable-next-line no-console
    console.error('[createStudent] Supabase error', { message: error.message, code: error.code, details: error.details, hint: error.hint, payload })
    throw new Error(error.message || 'Création impossible')
  }
  return data as Student
}

export async function updateStudent(id: string, patch: Partial<Student>) {
  if (MOCK_ENABLED) {
    const idx = mockStudents.findIndex((x) => x.id === id)
    if (idx < 0) throw new Error('Étudiant introuvable')
    mockStudents[idx] = { ...mockStudents[idx], ...patch, updated_at: new Date().toISOString() }
    return mockStudents[idx]
  }
  const { class: _c, id: _id, created_at: _ca, updated_at: _ua, ...rest } = patch as Student
  const payload = sanitize(rest as Record<string, unknown>)
  const { data, error } = await supabase
    .from('students')
    .update(payload as never)
    .eq('id', id)
    .select('*, class:classes(id, name, code)')
    .single()
  if (error) {
    // eslint-disable-next-line no-console
    console.error('[updateStudent] Supabase error', { message: error.message, code: error.code, details: error.details, hint: error.hint, payload })
    throw new Error(error.message || 'Mise à jour impossible')
  }
  return data as Student
}

export async function deleteStudent(id: string) {
  if (MOCK_ENABLED) {
    const idx = mockStudents.findIndex((x) => x.id === id)
    if (idx >= 0) mockStudents.splice(idx, 1)
    return
  }
  const { error } = await supabase.from('students').delete().eq('id', id)
  if (error) throw error
}

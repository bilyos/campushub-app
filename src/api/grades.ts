import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockGrades, mockStudents } from '@/lib/mock'
import type { Grade, Student } from '@/types/database'

export interface RankedStudent {
  rank: number
  id: string
  matricule: string
  name: string
  average: number
  count: number
}

export async function getGradesByStudent(studentId: string): Promise<Grade[]> {
  if (MOCK_ENABLED) return mockGrades.filter((g) => g.student_id === studentId)
  const { data, error } = await supabase
    .from('grades')
    .select('*')
    .eq('student_id', studentId)
    .order('graded_at', { ascending: false })
  if (error) {
    console.error('[getGradesByStudent]', error)
    throw new Error(error.message)
  }
  return (data ?? []) as Grade[]
}

export async function getClassRanking(classId: string): Promise<RankedStudent[]> {
  if (MOCK_ENABLED) {
    const inClass = mockStudents.filter((s) => s.class_id === classId)
    const rows = inClass.map((s) => {
      const grades = mockGrades.filter((g) => g.student_id === s.id)
      const sum = grades.reduce((acc, g) => acc + g.score * g.weight, 0)
      const w = grades.reduce((acc, g) => acc + g.weight, 0)
      const avg = w > 0 ? Math.round((sum / w) * 100) / 100 : 0
      return { rank: 0, id: s.id, matricule: s.matricule, name: `${s.first_name} ${s.last_name}`, average: avg, count: grades.length }
    })
    rows.sort((a, b) => b.average - a.average)
    rows.forEach((r, i) => (r.rank = i + 1))
    return rows
  }

  const { data: studentsData, error: stErr } = await supabase
    .from('students')
    .select('id, first_name, last_name, matricule')
    .eq('class_id', classId)

  if (stErr) {
    console.error('[getClassRanking:students]', stErr)
    throw new Error(stErr.message)
  }
  const students = (studentsData ?? []) as Pick<Student, 'id' | 'first_name' | 'last_name' | 'matricule'>[]
  if (students.length === 0) return []

  const ids = students.map((s) => s.id)
  const { data: gradesData, error: grErr } = await supabase
    .from('grades')
    .select('student_id, score, weight')
    .in('student_id', ids)

  if (grErr) {
    console.error('[getClassRanking:grades]', grErr)
    throw new Error(grErr.message)
  }
  const grades = (gradesData ?? []) as Array<{ student_id: string; score: number; weight: number }>

  const rows = students.map((s) => {
    const sg = grades.filter((g) => g.student_id === s.id)
    const sum = sg.reduce((a, g) => a + Number(g.score) * Number(g.weight), 0)
    const w = sg.reduce((a, g) => a + Number(g.weight), 0)
    const avg = w > 0 ? Math.round((sum / w) * 100) / 100 : 0
    return { rank: 0, id: s.id, matricule: s.matricule, name: `${s.first_name} ${s.last_name}`, average: avg, count: sg.length }
  })
  rows.sort((a, b) => b.average - a.average)
  rows.forEach((r, i) => (r.rank = i + 1))
  return rows
}

export async function createGrade(input: Partial<Grade>): Promise<Grade> {
  if (MOCK_ENABLED) {
    const next: Grade = {
      id: `g-${Date.now()}`,
      student_id: input.student_id || '',
      course_id: input.course_id || '',
      assessment_type: input.assessment_type || 'CC1',
      score: input.score ?? 0,
      max_score: input.max_score ?? 20,
      weight: input.weight ?? 1,
      comment: input.comment ?? null,
      graded_by: null,
      graded_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }
    mockGrades.unshift(next)
    return next
  }
  const { data, error } = await supabase.from('grades').insert(input as never).select().single()
  if (error) {
    console.error('[createGrade]', error)
    throw new Error(error.message)
  }
  return data as Grade
}

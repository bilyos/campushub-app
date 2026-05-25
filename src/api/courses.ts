import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockCourses } from '@/lib/mock'
import type { Course } from '@/types/database'

export async function listCourses(): Promise<Course[]> {
  if (MOCK_ENABLED) return mockCourses
  const { data, error } = await supabase.from('courses').select('*').order('code')
  if (error) {
    console.error('[listCourses]', error)
    throw new Error(error.message)
  }
  return (data ?? []) as Course[]
}

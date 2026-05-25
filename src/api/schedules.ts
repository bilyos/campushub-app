import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockSchedules } from '@/lib/mock'
import type { Schedule } from '@/types/database'

export async function listSchedulesByClass(classId: string): Promise<Schedule[]> {
  if (MOCK_ENABLED) return mockSchedules.filter((s) => s.class_id === classId)
  const { data, error } = await supabase
    .from('schedules')
    .select('*')
    .eq('class_id', classId)
    .order('day_of_week')
    .order('start_time')
  if (error) {
    console.error('[listSchedulesByClass]', error)
    throw new Error(error.message)
  }
  return (data ?? []) as Schedule[]
}

export async function createSchedule(input: Partial<Schedule>): Promise<Schedule> {
  if (MOCK_ENABLED) {
    const next: Schedule = {
      id: `sc-${Date.now()}`,
      course_id: input.course_id || '',
      class_id: input.class_id || '',
      teacher_id: input.teacher_id ?? null,
      day_of_week: input.day_of_week ?? 1,
      start_time: input.start_time || '08:00',
      end_time: input.end_time || '10:00',
      room: input.room ?? null,
      recurring: input.recurring ?? true,
      specific_date: input.specific_date ?? null,
      created_at: new Date().toISOString(),
    }
    mockSchedules.unshift(next)
    return next
  }
  const { data, error } = await supabase.from('schedules').insert(input as never).select().single()
  if (error) {
    console.error('[createSchedule]', error)
    throw new Error(error.message)
  }
  return data as Schedule
}

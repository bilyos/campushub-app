import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockClasses } from '@/lib/mock'
import type { Class } from '@/types/database'

export async function listClasses(): Promise<Class[]> {
  if (MOCK_ENABLED) return mockClasses
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw error
  return (data ?? []) as Class[]
}

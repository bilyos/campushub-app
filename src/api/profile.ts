import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockProfile } from '@/lib/mock'
import type { Profile } from '@/types/database'

export async function updateProfile(id: string, patch: Partial<Profile>): Promise<Profile> {
  if (MOCK_ENABLED) {
    Object.assign(mockProfile, patch)
    return mockProfile
  }

  const { class: _, id: _id, created_at: _ca, updated_at: _ua, role: _r, ...rest } = patch as Profile & Record<string, unknown>

  const { data, error } = await supabase
    .from('profiles')
    .update(rest as never)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('[updateProfile]', error)
    throw new Error(error.message)
  }
  return data as Profile
}

import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockAnnouncements } from '@/lib/mock'
import type { Announcement } from '@/types/database'

export async function listAnnouncements(): Promise<Announcement[]> {
  if (MOCK_ENABLED) return mockAnnouncements

  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('published_at', { ascending: false })

  if (error) {
    console.error('[listAnnouncements]', error)
    throw new Error(error.message)
  }
  return (data ?? []) as Announcement[]
}

export async function createAnnouncement(
  input: Pick<Announcement, 'title' | 'body' | 'priority' | 'audience'>
): Promise<Announcement> {
  if (MOCK_ENABLED) {
    const next: Announcement = {
      id: `an-${Date.now()}`,
      title: input.title,
      body: input.body,
      priority: input.priority,
      audience: input.audience,
      audience_ref: null,
      published: true,
      published_at: new Date().toISOString(),
      expires_at: null,
      author_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockAnnouncements.unshift(next)
    return next
  }

  const { data: user } = await supabase.auth.getUser()

  const payload = {
    title: input.title,
    body: input.body,
    priority: input.priority,
    audience: input.audience,
    published: true,
    published_at: new Date().toISOString(),
    author_id: user?.user?.id ?? null,
  }

  const { data, error } = await supabase
    .from('announcements')
    .insert(payload as never)
    .select()
    .single()

  if (error) {
    console.error('[createAnnouncement]', error)
    throw new Error(error.message)
  }
  return data as Announcement
}

export async function deleteAnnouncement(id: string) {
  if (MOCK_ENABLED) {
    const i = mockAnnouncements.findIndex((a) => a.id === id)
    if (i >= 0) mockAnnouncements.splice(i, 1)
    return
  }
  const { error } = await supabase.from('announcements').delete().eq('id', id)
  if (error) throw error
}

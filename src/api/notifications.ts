import { supabase } from '@/lib/supabase'
import { MOCK_ENABLED, mockNotifications } from '@/lib/mock'
import type { Notification } from '@/types/database'

export async function listNotifications(userId: string): Promise<Notification[]> {
  if (MOCK_ENABLED) return mockNotifications
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) {
    console.error('[listNotifications]', error)
    return []
  }
  return (data ?? []) as Notification[]
}

export async function markNotificationRead(id: string): Promise<void> {
  if (MOCK_ENABLED) {
    const n = mockNotifications.find((x) => x.id === id)
    if (n) n.read = true
    return
  }
  const { error } = await supabase.from('notifications').update({ read: true } as never).eq('id', id)
  if (error) console.error('[markNotificationRead]', error)
}

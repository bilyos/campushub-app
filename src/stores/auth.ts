import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { mockProfile, MOCK_ENABLED } from '@/lib/mock'
import type { Profile, UserRole } from '@/types/database'

export const useAuthStore = defineStore('auth', () => {
  const profile = ref<Profile | null>(null)
  const loading = ref(true)
  const initialized = ref(false)

  const isAuthenticated = computed(() => !!profile.value)
  const role = computed<UserRole | null>(() => profile.value?.role ?? null)
  const isStaff = computed(() => ['super_admin', 'administration'].includes(role.value ?? ''))

  async function init() {
    if (initialized.value) return
    loading.value = true
    try {
      if (MOCK_ENABLED) {
        // In mock mode, auto-sign-in as the demo super_admin profile
        const cached = localStorage.getItem('campushub.mock.signed-in')
        if (cached === '1') profile.value = mockProfile
      } else {
        const { data: sessionData } = await supabase.auth.getSession()
        if (sessionData.session?.user) {
          await loadProfile(sessionData.session.user.id)
        }
        supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) await loadProfile(session.user.id)
          else profile.value = null
        })
      }
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  async function loadProfile(userId: string) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (!error && data) profile.value = data as Profile
  }

  async function signIn(email: string, password: string) {
    if (MOCK_ENABLED) {
      // Accept any credentials in mock mode
      profile.value = { ...mockProfile, email }
      localStorage.setItem('campushub.mock.signed-in', '1')
      return { error: null }
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error }
    if (data.user) await loadProfile(data.user.id)
    return { error: null }
  }

  async function signUp(email: string, password: string, fullName: string, userRole: UserRole = 'student') {
    if (MOCK_ENABLED) {
      profile.value = { ...mockProfile, email, full_name: fullName, role: userRole }
      localStorage.setItem('campushub.mock.signed-in', '1')
      return { error: null }
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: userRole } },
    })
    return { error }
  }

  async function signOut() {
    if (MOCK_ENABLED) {
      profile.value = null
      localStorage.removeItem('campushub.mock.signed-in')
      return
    }
    await supabase.auth.signOut()
    profile.value = null
  }

  async function resetPassword(email: string) {
    if (MOCK_ENABLED) return { error: null }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    return { error }
  }

  async function updatePassword(newPassword: string) {
    if (MOCK_ENABLED) return { error: null }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    return { error }
  }

  function hasRole(...roles: UserRole[]) {
    return role.value !== null && roles.includes(role.value)
  }

  return {
    profile,
    loading,
    initialized,
    isAuthenticated,
    role,
    isStaff,
    init,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    hasRole,
  }
})

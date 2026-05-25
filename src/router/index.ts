import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types/database'

const routes: RouteRecordRaw[] = [
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: '', redirect: '/auth/login' },
      { path: 'login', name: 'login', component: () => import('@/pages/auth/Login.vue'), meta: { guest: true } },
      { path: 'signup', name: 'signup', component: () => import('@/pages/auth/Signup.vue'), meta: { guest: true } },
      { path: 'forgot', name: 'forgot-password', component: () => import('@/pages/auth/ForgotPassword.vue'), meta: { guest: true } },
      { path: 'reset-password', name: 'reset-password', component: () => import('@/pages/auth/ResetPassword.vue'), meta: { guest: true } },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: () => import('@/pages/dashboard/Dashboard.vue') },

      { path: 'students', name: 'students', component: () => import('@/pages/students/StudentsList.vue') },
      { path: 'students/new', name: 'student-new', component: () => import('@/pages/students/StudentForm.vue') },
      { path: 'students/:id', name: 'student-detail', component: () => import('@/pages/students/StudentDetail.vue') },
      { path: 'students/:id/edit', name: 'student-edit', component: () => import('@/pages/students/StudentForm.vue') },

      { path: 'grades', name: 'grades', component: () => import('@/pages/grades/Grades.vue') },
      { path: 'absences', name: 'absences', component: () => import('@/pages/absences/Absences.vue') },
      { path: 'schedules', name: 'schedules', component: () => import('@/pages/schedules/Schedules.vue') },
      { path: 'payments', name: 'payments', component: () => import('@/pages/payments/Payments.vue') },
      { path: 'announcements', name: 'announcements', component: () => import('@/pages/announcements/Announcements.vue') },
      { path: 'settings', name: 'settings', component: () => import('@/pages/settings/Settings.vue') },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.initialized) await auth.init()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }
  const requiredRoles = to.meta.roles as UserRole[] | undefined
  if (requiredRoles && requiredRoles.length > 0 && !auth.hasRole(...requiredRoles)) {
    return { name: 'dashboard' }
  }
})

export default router

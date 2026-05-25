// ============================================================
// Mock data — used when VITE_ENABLE_MOCK_DATA=true.
// Keeps the app fully functional without a Supabase connection.
// ============================================================

import type {
  Student,
  Class,
  Department,
  Course,
  Grade,
  Absence,
  Payment,
  Announcement,
  Schedule,
  Notification,
  Profile,
} from '@/types/database'

export const MOCK_ENABLED = import.meta.env.VITE_ENABLE_MOCK_DATA !== 'false'

export const mockProfile: Profile = {
  id: 'mock-user-id',
  email: 'admin@campushub.app',
  full_name: 'Aminata Diallo',
  avatar_url: null,
  phone: '+221 77 123 45 67',
  role: 'super_admin',
  is_active: true,
  locale: 'fr',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export const mockDepartments: Department[] = [
  { id: 'd1', name: 'Informatique', code: 'INFO', description: 'Génie Logiciel & Systèmes', head_id: null, created_at: '', updated_at: '' },
  { id: 'd2', name: 'Gestion', code: 'GEST', description: 'Management & Finance', head_id: null, created_at: '', updated_at: '' },
  { id: 'd3', name: 'Communication', code: 'COMM', description: 'Communication & Médias', head_id: null, created_at: '', updated_at: '' },
  { id: 'd4', name: 'Génie Civil', code: 'GC', description: 'BTP', head_id: null, created_at: '', updated_at: '' },
]

export const mockClasses: Class[] = [
  { id: 'c1', name: 'L1 Informatique', code: 'L1-INFO', department_id: 'd1', academic_year: '2025-2026', level: 'Licence 1', capacity: 60, created_at: '', updated_at: '' },
  { id: 'c2', name: 'L2 Informatique', code: 'L2-INFO', department_id: 'd1', academic_year: '2025-2026', level: 'Licence 2', capacity: 55, created_at: '', updated_at: '' },
  { id: 'c3', name: 'L3 Informatique', code: 'L3-INFO', department_id: 'd1', academic_year: '2025-2026', level: 'Licence 3', capacity: 45, created_at: '', updated_at: '' },
  { id: 'c4', name: 'L1 Gestion', code: 'L1-GEST', department_id: 'd2', academic_year: '2025-2026', level: 'Licence 1', capacity: 80, created_at: '', updated_at: '' },
  { id: 'c5', name: 'M1 Communication', code: 'M1-COMM', department_id: 'd3', academic_year: '2025-2026', level: 'Master 1', capacity: 35, created_at: '', updated_at: '' },
]

const firstNames = ['Aïcha', 'Mamadou', 'Fatima', 'Ibrahim', 'Nadia', 'Cheikh', 'Mariama', 'Ousmane', 'Awa', 'Modou', 'Khadija', 'Abdou', 'Sokhna', 'Bineta', 'Pape', 'Anta']
const lastNames = ['Diallo', 'Sow', 'Touré', 'Koné', 'Ba', 'Ndiaye', 'Bâ', 'Sy', 'Diop', 'Fall', 'Cissé', 'Mbaye', 'Faye', 'Sarr', 'Ndoye', 'Gueye']
const countries = ['Sénégal', 'Mali', 'Côte d\'Ivoire', 'Burkina Faso', 'Guinée', 'Bénin', 'Togo', 'Niger']

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export const mockStudents: Student[] = Array.from({ length: 48 }, (_, i) => {
  const cls = rand(mockClasses)
  return {
    id: `s${i + 1}`,
    profile_id: null,
    matricule: `CH-2025-${String(i + 1).padStart(4, '0')}`,
    first_name: rand(firstNames),
    last_name: rand(lastNames),
    date_of_birth: `200${rand([2, 3, 4])}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`,
    gender: Math.random() > 0.5 ? 'female' : 'male',
    nationality: rand(countries),
    address: 'Dakar, Sénégal',
    phone: `+221 ${70 + Math.floor(Math.random() * 8)} ${String(Math.floor(Math.random() * 900) + 100)} ${String(Math.floor(Math.random() * 90) + 10)} ${String(Math.floor(Math.random() * 90) + 10)}`,
    emergency_contact: null,
    class_id: cls.id,
    enrollment_date: '2025-10-01',
    status: Math.random() > 0.95 ? 'suspended' : 'active',
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    class: { id: cls.id, name: cls.name, code: cls.code },
  }
})

export const mockCourses: Course[] = [
  { id: 'co1', code: 'INF101', name: 'Algorithmique', credits: 6, department_id: 'd1', teacher_id: null, class_id: 'c1', semester: 'S1', academic_year: '2025-2026', description: null, created_at: '', updated_at: '' },
  { id: 'co2', code: 'INF102', name: 'Programmation Web', credits: 5, department_id: 'd1', teacher_id: null, class_id: 'c2', semester: 'S1', academic_year: '2025-2026', description: null, created_at: '', updated_at: '' },
  { id: 'co3', code: 'INF201', name: 'Bases de données', credits: 5, department_id: 'd1', teacher_id: null, class_id: 'c2', semester: 'S2', academic_year: '2025-2026', description: null, created_at: '', updated_at: '' },
  { id: 'co4', code: 'GEST101', name: 'Comptabilité générale', credits: 4, department_id: 'd2', teacher_id: null, class_id: 'c4', semester: 'S1', academic_year: '2025-2026', description: null, created_at: '', updated_at: '' },
]

export const mockGrades: Grade[] = mockStudents.slice(0, 20).flatMap((s, idx) =>
  mockCourses.slice(0, 3).map((c, j) => ({
    id: `g${idx}-${j}`,
    student_id: s.id,
    course_id: c.id,
    assessment_type: ['CC1', 'CC2', 'Examen'][j],
    score: Math.round((8 + Math.random() * 11) * 100) / 100,
    max_score: 20,
    weight: 1,
    comment: null,
    graded_by: null,
    graded_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  }))
)

export const mockAbsences: Absence[] = mockStudents.slice(0, 30).map((s, i) => ({
  id: `a${i}`,
  student_id: s.id,
  course_id: rand(mockCourses).id,
  date: new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
  type: rand(['absent', 'late', 'excused'] as const),
  duration_minutes: 60,
  justified: Math.random() > 0.6,
  justification: null,
  recorded_by: null,
  created_at: new Date().toISOString(),
}))

export const mockPayments: Payment[] = mockStudents.slice(0, 40).map((s, i) => {
  const amount = [350000, 450000, 600000][i % 3]
  const isPaid = i % 3 !== 2
  return {
    id: `p${i}`,
    student_id: s.id,
    invoice_number: `INV-2025-${String(1000 + i).padStart(5, '0')}`,
    description: 'Frais de scolarité 2025-2026',
    amount,
    amount_paid: isPaid ? amount : i % 5 === 0 ? amount / 2 : 0,
    currency: 'XOF',
    due_date: '2025-12-31',
    paid_at: isPaid ? new Date(Date.now() - i * 86400000).toISOString() : null,
    status: isPaid ? 'paid' : i % 5 === 0 ? 'partial' : i % 4 === 0 ? 'overdue' : 'pending',
    method: isPaid ? rand(['mobile_money', 'bank_transfer', 'cash'] as const) : null,
    transaction_ref: null,
    academic_year: '2025-2026',
    recorded_by: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
})

export const mockAnnouncements: Announcement[] = [
  {
    id: 'an1',
    title: 'Rentrée académique 2025-2026',
    body: 'La rentrée officielle aura lieu le 7 octobre 2025. Consultez votre emploi du temps en ligne.',
    priority: 'high',
    audience: 'all',
    audience_ref: null,
    published: true,
    published_at: new Date(Date.now() - 86400000).toISOString(),
    expires_at: null,
    author_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'an2',
    title: 'Paiement frais — Date limite',
    body: 'Les frais de scolarité doivent être réglés avant le 30 novembre. Plusieurs moyens de paiement acceptés.',
    priority: 'urgent',
    audience: 'students',
    audience_ref: null,
    published: true,
    published_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    expires_at: null,
    author_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'an3',
    title: 'Nouveau portail CampusHub',
    body: 'Découvrez votre nouveau portail universitaire moderne et intuitif.',
    priority: 'normal',
    audience: 'all',
    audience_ref: null,
    published: true,
    published_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    expires_at: null,
    author_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const mockSchedules: Schedule[] = [
  { id: 'sc1', course_id: 'co1', class_id: 'c1', teacher_id: null, day_of_week: 1, start_time: '08:00', end_time: '10:00', room: 'A101', recurring: true, specific_date: null, created_at: '' },
  { id: 'sc2', course_id: 'co2', class_id: 'c2', teacher_id: null, day_of_week: 1, start_time: '10:15', end_time: '12:15', room: 'B202', recurring: true, specific_date: null, created_at: '' },
  { id: 'sc3', course_id: 'co3', class_id: 'c2', teacher_id: null, day_of_week: 2, start_time: '14:00', end_time: '16:00', room: 'A105', recurring: true, specific_date: null, created_at: '' },
  { id: 'sc4', course_id: 'co4', class_id: 'c4', teacher_id: null, day_of_week: 3, start_time: '09:00', end_time: '11:00', room: 'C301', recurring: true, specific_date: null, created_at: '' },
  { id: 'sc5', course_id: 'co1', class_id: 'c1', teacher_id: null, day_of_week: 4, start_time: '13:00', end_time: '15:00', room: 'A101', recurring: true, specific_date: null, created_at: '' },
]

export const mockNotifications: Notification[] = [
  { id: 'n1', recipient_id: 'mock-user-id', title: 'Nouvelle inscription', body: 'Aïcha Diallo s\'est inscrite en L1 Informatique.', type: 'info', link: '/students', read: false, created_at: new Date(Date.now() - 60000 * 5).toISOString() },
  { id: 'n2', recipient_id: 'mock-user-id', title: 'Paiement reçu', body: 'Paiement de 450 000 XOF reçu de Mamadou Sow.', type: 'success', link: '/payments', read: false, created_at: new Date(Date.now() - 60000 * 30).toISOString() },
  { id: 'n3', recipient_id: 'mock-user-id', title: 'Conflit emploi du temps', body: 'Conflit détecté en salle A101 mardi à 10h.', type: 'warning', link: '/schedules', read: true, created_at: new Date(Date.now() - 60000 * 120).toISOString() },
]

export type UserRole = 'super_admin' | 'administration' | 'teacher' | 'student' | 'accountant'
export type StudentStatus = 'active' | 'graduated' | 'suspended' | 'dropped'
export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'overdue' | 'cancelled'
export type PaymentMethod = 'cash' | 'bank_transfer' | 'mobile_money' | 'card' | 'check'
export type AbsenceType = 'absent' | 'late' | 'excused'
export type AnnouncementPriority = 'low' | 'normal' | 'high' | 'urgent'
export type AnnouncementAudience = 'all' | 'students' | 'teachers' | 'staff' | 'department' | 'class'

export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  phone: string | null
  role: UserRole
  is_active: boolean
  locale: string
  created_at: string
  updated_at: string
}

export interface Department {
  id: string
  name: string
  code: string
  description: string | null
  head_id: string | null
  created_at: string
  updated_at: string
}

export interface Class {
  id: string
  name: string
  code: string
  department_id: string | null
  academic_year: string
  level: string
  capacity: number
  created_at: string
  updated_at: string
}

export interface Student {
  id: string
  profile_id: string | null
  matricule: string
  first_name: string
  last_name: string
  date_of_birth: string | null
  gender: 'male' | 'female' | 'other' | null
  nationality: string | null
  address: string | null
  phone: string | null
  emergency_contact: string | null
  class_id: string | null
  enrollment_date: string
  status: StudentStatus
  avatar_url: string | null
  created_at: string
  updated_at: string
  // Joined fields (optional)
  class?: Pick<Class, 'id' | 'name' | 'code'> | null
}

export interface Teacher {
  id: string
  profile_id: string | null
  employee_id: string
  first_name: string
  last_name: string
  department_id: string | null
  specialization: string | null
  hire_date: string
  created_at: string
  updated_at: string
}

export interface Course {
  id: string
  code: string
  name: string
  description: string | null
  credits: number
  department_id: string | null
  teacher_id: string | null
  class_id: string | null
  semester: string | null
  academic_year: string
  created_at: string
  updated_at: string
}

export interface Grade {
  id: string
  student_id: string
  course_id: string
  assessment_type: string
  score: number
  max_score: number
  weight: number
  comment: string | null
  graded_by: string | null
  graded_at: string
  created_at: string
}

export interface Absence {
  id: string
  student_id: string
  course_id: string | null
  date: string
  type: AbsenceType
  duration_minutes: number | null
  justified: boolean
  justification: string | null
  recorded_by: string | null
  created_at: string
}

export interface Schedule {
  id: string
  course_id: string
  class_id: string
  teacher_id: string | null
  day_of_week: number
  start_time: string
  end_time: string
  room: string | null
  recurring: boolean
  specific_date: string | null
  created_at: string
}

export interface Payment {
  id: string
  student_id: string
  invoice_number: string
  description: string
  amount: number
  amount_paid: number
  currency: string
  due_date: string | null
  paid_at: string | null
  status: PaymentStatus
  method: PaymentMethod | null
  transaction_ref: string | null
  academic_year: string
  recorded_by: string | null
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: string
  title: string
  body: string
  priority: AnnouncementPriority
  audience: AnnouncementAudience
  audience_ref: string | null
  published: boolean
  published_at: string
  expires_at: string | null
  author_id: string | null
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  recipient_id: string
  title: string
  body: string | null
  type: string
  link: string | null
  read: boolean
  created_at: string
}

// ============================================================
// Supabase Database type (lightweight; expand if you generate via supabase gen types)
// ============================================================
export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & Pick<Profile, 'id' | 'email' | 'full_name'>; Update: Partial<Profile> }
      departments: { Row: Department; Insert: Omit<Department, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Department, 'id'>>; Update: Partial<Department> }
      classes: { Row: Class; Insert: Omit<Class, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Class, 'id'>>; Update: Partial<Class> }
      students: { Row: Student; Insert: Omit<Student, 'id' | 'created_at' | 'updated_at' | 'class'> & Partial<Pick<Student, 'id'>>; Update: Partial<Student> }
      teachers: { Row: Teacher; Insert: Omit<Teacher, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Teacher, 'id'>>; Update: Partial<Teacher> }
      courses: { Row: Course; Insert: Omit<Course, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Course, 'id'>>; Update: Partial<Course> }
      grades: { Row: Grade; Insert: Omit<Grade, 'id' | 'created_at'> & Partial<Pick<Grade, 'id'>>; Update: Partial<Grade> }
      absences: { Row: Absence; Insert: Omit<Absence, 'id' | 'created_at'> & Partial<Pick<Absence, 'id'>>; Update: Partial<Absence> }
      schedules: { Row: Schedule; Insert: Omit<Schedule, 'id' | 'created_at'> & Partial<Pick<Schedule, 'id'>>; Update: Partial<Schedule> }
      payments: { Row: Payment; Insert: Omit<Payment, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Payment, 'id'>>; Update: Partial<Payment> }
      announcements: { Row: Announcement; Insert: Omit<Announcement, 'id' | 'created_at' | 'updated_at'> & Partial<Pick<Announcement, 'id'>>; Update: Partial<Announcement> }
      notifications: { Row: Notification; Insert: Omit<Notification, 'id' | 'created_at'> & Partial<Pick<Notification, 'id'>>; Update: Partial<Notification> }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      student_status: StudentStatus
      payment_status: PaymentStatus
      payment_method: PaymentMethod
      absence_type: AbsenceType
      announcement_priority: AnnouncementPriority
      announcement_audience: AnnouncementAudience
    }
  }
}

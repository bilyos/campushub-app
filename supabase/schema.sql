-- ============================================================
-- CampusHub — Database Schema
-- PostgreSQL 15 / Supabase
-- ============================================================
-- This schema defines the complete data model for CampusHub.
-- Run this file in the Supabase SQL editor BEFORE policies.sql.
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================
create type user_role as enum (
  'super_admin',
  'administration',
  'teacher',
  'student',
  'accountant'
);

create type student_status as enum ('active', 'graduated', 'suspended', 'dropped');
create type payment_status as enum ('pending', 'paid', 'partial', 'overdue', 'cancelled');
create type payment_method as enum ('cash', 'bank_transfer', 'mobile_money', 'card', 'check');
create type absence_type as enum ('absent', 'late', 'excused');
create type announcement_priority as enum ('low', 'normal', 'high', 'urgent');
create type announcement_audience as enum ('all', 'students', 'teachers', 'staff', 'department', 'class');

-- ============================================================
-- PROFILES (linked to auth.users)
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  avatar_url text,
  phone text,
  role user_role not null default 'student',
  is_active boolean not null default true,
  locale text not null default 'fr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles(role);
create index profiles_email_idx on public.profiles(email);

-- ============================================================
-- DEPARTMENTS
-- ============================================================
create table public.departments (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  code text unique not null,
  description text,
  head_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- CLASSES (academic groups)
-- ============================================================
create table public.classes (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  code text unique not null,
  department_id uuid references public.departments(id) on delete set null,
  academic_year text not null,
  level text not null,
  capacity int not null default 50,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index classes_department_idx on public.classes(department_id);

-- ============================================================
-- STUDENTS
-- ============================================================
create table public.students (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  matricule text unique not null,
  first_name text not null,
  last_name text not null,
  date_of_birth date,
  gender text check (gender in ('male', 'female', 'other')),
  nationality text,
  address text,
  phone text,
  emergency_contact text,
  class_id uuid references public.classes(id) on delete set null,
  enrollment_date date not null default current_date,
  status student_status not null default 'active',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index students_matricule_idx on public.students(matricule);
create index students_class_idx on public.students(class_id);
create index students_status_idx on public.students(status);
create index students_search_idx on public.students using gin (
  to_tsvector('simple', coalesce(first_name,'') || ' ' || coalesce(last_name,'') || ' ' || coalesce(matricule,''))
);

-- ============================================================
-- TEACHERS
-- ============================================================
create table public.teachers (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  employee_id text unique not null,
  first_name text not null,
  last_name text not null,
  department_id uuid references public.departments(id) on delete set null,
  specialization text,
  hire_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- COURSES
-- ============================================================
create table public.courses (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  name text not null,
  description text,
  credits int not null default 3,
  department_id uuid references public.departments(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  class_id uuid references public.classes(id) on delete set null,
  semester text,
  academic_year text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index courses_class_idx on public.courses(class_id);
create index courses_teacher_idx on public.courses(teacher_id);

-- ============================================================
-- GRADES
-- ============================================================
create table public.grades (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  assessment_type text not null,
  score numeric(5,2) not null check (score >= 0 and score <= 20),
  max_score numeric(5,2) not null default 20,
  weight numeric(3,2) not null default 1.0,
  comment text,
  graded_by uuid references public.teachers(id) on delete set null,
  graded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index grades_student_idx on public.grades(student_id);
create index grades_course_idx on public.grades(course_id);

-- ============================================================
-- ABSENCES
-- ============================================================
create table public.absences (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  date date not null,
  type absence_type not null default 'absent',
  duration_minutes int,
  justified boolean not null default false,
  justification text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index absences_student_idx on public.absences(student_id);
create index absences_date_idx on public.absences(date desc);

-- ============================================================
-- SCHEDULES (timetable)
-- ============================================================
create table public.schedules (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references public.courses(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid references public.teachers(id) on delete set null,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  room text,
  recurring boolean not null default true,
  specific_date date,
  created_at timestamptz not null default now()
);

create index schedules_class_idx on public.schedules(class_id);
create index schedules_day_idx on public.schedules(day_of_week);

-- ============================================================
-- PAYMENTS
-- ============================================================
create table public.payments (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.students(id) on delete cascade,
  invoice_number text unique not null,
  description text not null,
  amount numeric(12,2) not null check (amount >= 0),
  amount_paid numeric(12,2) not null default 0 check (amount_paid >= 0),
  currency text not null default 'XOF',
  due_date date,
  paid_at timestamptz,
  status payment_status not null default 'pending',
  method payment_method,
  transaction_ref text,
  academic_year text not null,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payments_student_idx on public.payments(student_id);
create index payments_status_idx on public.payments(status);
create index payments_due_date_idx on public.payments(due_date);

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================
create table public.announcements (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  body text not null,
  priority announcement_priority not null default 'normal',
  audience announcement_audience not null default 'all',
  audience_ref uuid,
  published boolean not null default true,
  published_at timestamptz not null default now(),
  expires_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index announcements_published_idx on public.announcements(published, published_at desc);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'info',
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_recipient_idx on public.notifications(recipient_id, read, created_at desc);

-- ============================================================
-- TRIGGERS — auto-update updated_at
-- ============================================================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles','departments','classes','students','teachers','courses','payments','announcements'
  ] loop
    execute format(
      'create trigger trg_%I_updated before update on public.%I
       for each row execute function public.touch_updated_at();', t, t
    );
  end loop;
end $$;

-- ============================================================
-- TRIGGER — auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- VIEW — student average grades
-- ============================================================
create or replace view public.v_student_averages as
select
  s.id as student_id,
  s.matricule,
  s.first_name || ' ' || s.last_name as full_name,
  s.class_id,
  c.name as class_name,
  round(avg(g.score * g.weight) / nullif(avg(g.weight), 0), 2) as average,
  count(g.id) as grade_count
from public.students s
left join public.grades g on g.student_id = s.id
left join public.classes c on c.id = s.class_id
group by s.id, c.name;

-- ============================================================
-- VIEW — finance KPIs
-- ============================================================
create or replace view public.v_finance_kpis as
select
  count(*) filter (where status = 'paid') as paid_count,
  count(*) filter (where status = 'pending') as pending_count,
  count(*) filter (where status = 'overdue') as overdue_count,
  coalesce(sum(amount_paid), 0) as total_collected,
  coalesce(sum(amount - amount_paid) filter (where status in ('pending','partial','overdue')), 0) as total_outstanding
from public.payments;

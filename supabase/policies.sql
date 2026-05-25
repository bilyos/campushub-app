-- ============================================================
-- CampusHub — Row Level Security (RLS) Policies
-- ============================================================
-- Run AFTER schema.sql. Enables RLS on every table and defines
-- role-based access controls.
-- ============================================================

-- Helper: get current user role
create or replace function public.current_user_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role in ('super_admin','administration') from public.profiles where id = auth.uid()),
    false
  )
$$;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'super_admin' from public.profiles where id = auth.uid()), false)
$$;

-- ============================================================
-- ENABLE RLS
-- ============================================================
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.courses enable row level security;
alter table public.grades enable row level security;
alter table public.absences enable row level security;
alter table public.schedules enable row level security;
alter table public.payments enable row level security;
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;

-- ============================================================
-- PROFILES
-- ============================================================
create policy "profiles_self_read"
  on public.profiles for select
  using (auth.uid() = id or public.is_staff());

create policy "profiles_self_update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_admin_all"
  on public.profiles for all
  using (public.is_staff())
  with check (public.is_staff());

-- ============================================================
-- DEPARTMENTS, CLASSES — readable by all authenticated, writable by staff
-- ============================================================
create policy "departments_read" on public.departments for select using (auth.role() = 'authenticated');
create policy "departments_write" on public.departments for all using (public.is_staff()) with check (public.is_staff());

create policy "classes_read" on public.classes for select using (auth.role() = 'authenticated');
create policy "classes_write" on public.classes for all using (public.is_staff()) with check (public.is_staff());

-- ============================================================
-- STUDENTS
-- ============================================================
create policy "students_read_own"
  on public.students for select
  using (profile_id = auth.uid() or public.is_staff() or public.current_user_role() = 'teacher');

create policy "students_write_staff"
  on public.students for all
  using (public.is_staff())
  with check (public.is_staff());

-- ============================================================
-- TEACHERS
-- ============================================================
create policy "teachers_read" on public.teachers for select using (auth.role() = 'authenticated');
create policy "teachers_write_staff" on public.teachers for all using (public.is_staff()) with check (public.is_staff());

-- ============================================================
-- COURSES
-- ============================================================
create policy "courses_read" on public.courses for select using (auth.role() = 'authenticated');
create policy "courses_write_staff" on public.courses for all using (public.is_staff()) with check (public.is_staff());

-- ============================================================
-- GRADES
-- ============================================================
create policy "grades_read_own_or_staff"
  on public.grades for select
  using (
    exists (select 1 from public.students s where s.id = grades.student_id and s.profile_id = auth.uid())
    or public.is_staff()
    or public.current_user_role() = 'teacher'
  );

create policy "grades_write_teacher_staff"
  on public.grades for all
  using (public.is_staff() or public.current_user_role() = 'teacher')
  with check (public.is_staff() or public.current_user_role() = 'teacher');

-- ============================================================
-- ABSENCES
-- ============================================================
create policy "absences_read_own_or_staff"
  on public.absences for select
  using (
    exists (select 1 from public.students s where s.id = absences.student_id and s.profile_id = auth.uid())
    or public.is_staff()
    or public.current_user_role() = 'teacher'
  );

create policy "absences_write_teacher_staff"
  on public.absences for all
  using (public.is_staff() or public.current_user_role() = 'teacher')
  with check (public.is_staff() or public.current_user_role() = 'teacher');

-- ============================================================
-- SCHEDULES
-- ============================================================
create policy "schedules_read" on public.schedules for select using (auth.role() = 'authenticated');
create policy "schedules_write_staff" on public.schedules for all using (public.is_staff()) with check (public.is_staff());

-- ============================================================
-- PAYMENTS — students see own, accountant/staff see all
-- ============================================================
create policy "payments_read_own_or_finance"
  on public.payments for select
  using (
    exists (select 1 from public.students s where s.id = payments.student_id and s.profile_id = auth.uid())
    or public.is_staff()
    or public.current_user_role() = 'accountant'
  );

create policy "payments_write_finance"
  on public.payments for all
  using (public.is_staff() or public.current_user_role() = 'accountant')
  with check (public.is_staff() or public.current_user_role() = 'accountant');

-- ============================================================
-- ANNOUNCEMENTS — read by all, write by staff
-- ============================================================
create policy "announcements_read"
  on public.announcements for select
  using (published = true and (expires_at is null or expires_at > now()));

create policy "announcements_write_staff"
  on public.announcements for all
  using (public.is_staff())
  with check (public.is_staff());

-- ============================================================
-- NOTIFICATIONS — only recipient
-- ============================================================
create policy "notifications_own"
  on public.notifications for all
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

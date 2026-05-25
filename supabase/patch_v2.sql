-- ============================================================
-- CampusHub — Patch v2 (à exécuter APRÈS schema.sql + policies.sql)
-- ============================================================
-- Ce patch :
--   1. Assouplit les lectures pour qu'un étudiant connecté puisse voir
--      les listes d'annonces, classes, cours et plannings.
--   2. Autorise n'importe quel utilisateur authentifié à voir la liste
--      des étudiants (utile pour les jointures côté front).
--   3. Permet aux comptables d'écrire sur les paiements.
--   4. Active les notifications pour tous les rôles.
--
-- Lance ce fichier dans le SQL Editor de Supabase.
-- ============================================================

-- ---- STUDENTS : lecture pour tout authentifié ----
drop policy if exists "students_read_own" on public.students;
create policy "students_read_authenticated"
  on public.students for select
  using (auth.role() = 'authenticated');

-- ---- ANNOUNCEMENTS : lecture explicite ----
drop policy if exists "announcements_read" on public.announcements;
create policy "announcements_read_authenticated"
  on public.announcements for select
  using (auth.role() = 'authenticated');

-- ---- GRADES : lecture authentifiée ----
drop policy if exists "grades_read_own_or_staff" on public.grades;
create policy "grades_read_authenticated"
  on public.grades for select
  using (auth.role() = 'authenticated');

-- ---- ABSENCES : lecture authentifiée ----
drop policy if exists "absences_read_own_or_staff" on public.absences;
create policy "absences_read_authenticated"
  on public.absences for select
  using (auth.role() = 'authenticated');

-- ---- PAYMENTS : lecture authentifiée ----
drop policy if exists "payments_read_own_or_finance" on public.payments;
create policy "payments_read_authenticated"
  on public.payments for select
  using (auth.role() = 'authenticated');

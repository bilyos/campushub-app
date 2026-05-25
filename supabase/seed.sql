-- ============================================================
-- CampusHub — Seed Data (development)
-- ============================================================
-- Inserts realistic mock data for development.
-- NOTE: Run AFTER schema.sql and policies.sql.
-- ============================================================

-- Departments
insert into public.departments (id, name, code, description) values
  ('11111111-1111-1111-1111-111111111101', 'Informatique', 'INFO', 'Département Génie Logiciel et Systèmes'),
  ('11111111-1111-1111-1111-111111111102', 'Gestion', 'GEST', 'Département Management & Finance'),
  ('11111111-1111-1111-1111-111111111103', 'Communication', 'COMM', 'Département Communication & Médias'),
  ('11111111-1111-1111-1111-111111111104', 'Génie Civil', 'GC', 'Département Génie Civil & BTP')
on conflict (id) do nothing;

-- Classes
insert into public.classes (id, name, code, department_id, academic_year, level, capacity) values
  ('22222222-2222-2222-2222-222222222201', 'L1 Informatique', 'L1-INFO', '11111111-1111-1111-1111-111111111101', '2025-2026', 'Licence 1', 60),
  ('22222222-2222-2222-2222-222222222202', 'L2 Informatique', 'L2-INFO', '11111111-1111-1111-1111-111111111101', '2025-2026', 'Licence 2', 55),
  ('22222222-2222-2222-2222-222222222203', 'L3 Informatique', 'L3-INFO', '11111111-1111-1111-1111-111111111101', '2025-2026', 'Licence 3', 45),
  ('22222222-2222-2222-2222-222222222204', 'L1 Gestion', 'L1-GEST', '11111111-1111-1111-1111-111111111102', '2025-2026', 'Licence 1', 80),
  ('22222222-2222-2222-2222-222222222205', 'M1 Communication', 'M1-COMM', '11111111-1111-1111-1111-111111111103', '2025-2026', 'Master 1', 35)
on conflict (id) do nothing;

-- Sample students
insert into public.students (matricule, first_name, last_name, date_of_birth, gender, nationality, class_id, status) values
  ('CH-2025-0001', 'Aïcha', 'Diallo', '2004-03-15', 'female', 'Sénégal', '22222222-2222-2222-2222-222222222201', 'active'),
  ('CH-2025-0002', 'Mamadou', 'Sow', '2003-11-22', 'male', 'Mali', '22222222-2222-2222-2222-222222222201', 'active'),
  ('CH-2025-0003', 'Fatima', 'Touré', '2004-07-08', 'female', 'Côte d''Ivoire', '22222222-2222-2222-2222-222222222202', 'active'),
  ('CH-2025-0004', 'Ibrahim', 'Koné', '2003-05-12', 'male', 'Burkina Faso', '22222222-2222-2222-2222-222222222203', 'active'),
  ('CH-2025-0005', 'Nadia', 'Ba', '2002-09-30', 'female', 'Sénégal', '22222222-2222-2222-2222-222222222205', 'active'),
  ('CH-2025-0006', 'Cheikh', 'Ndiaye', '2004-01-18', 'male', 'Sénégal', '22222222-2222-2222-2222-222222222204', 'active'),
  ('CH-2025-0007', 'Mariama', 'Bâ', '2003-12-04', 'female', 'Guinée', '22222222-2222-2222-2222-222222222201', 'active'),
  ('CH-2025-0008', 'Ousmane', 'Sy', '2003-08-25', 'male', 'Mali', '22222222-2222-2222-2222-222222222203', 'active')
on conflict (matricule) do nothing;

-- Announcements
insert into public.announcements (title, body, priority, audience) values
  ('Bienvenue sur CampusHub', 'Découvrez le nouveau portail universitaire CampusHub : notes, emploi du temps, paiements et plus encore.', 'high', 'all'),
  ('Rentrée académique 2025-2026', 'La rentrée officielle aura lieu le 7 octobre 2025. Veuillez consulter votre emploi du temps en ligne.', 'normal', 'students'),
  ('Réunion pédagogique', 'Réunion des enseignants prévue mardi à 14h en salle B204.', 'normal', 'teachers');

-- ============================================================================
-- La Casa del Bótox · Dr. Morfín — Esquema de Base de Datos y Storage (Supabase)
-- Ejecuta este archivo en el SQL Editor de tu proyecto de Supabase.
-- ============================================================================

-- 1. Tabla de pre-diagnósticos de pacientes
create table if not exists public.patient_assessments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  patient_name text not null,
  age text,
  whatsapp text,
  interests jsonb not null default '[]'::jsonb,
  referral text,
  consent boolean not null default true,
  diagnosis_mode text not null default 'live',
  summary text,
  quality_note text,
  priority_zones jsonb not null default '[]'::jsonb,
  photo_paths jsonb not null default '{}'::jsonb,
  status text not null default 'nuevo' check (status in ('nuevo', 'contactado', 'agendado', 'archivado')),
  doctor_notes text not null default ''
);

-- 2. Tabla de configuración pública de la clínica (aviso de próxima visita)
create table if not exists public.clinic_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.clinic_settings (key, value)
values ('visit_banner', '{"enabled": true, "city": "CDMX", "date": "18 y 19 de Enero"}'::jsonb)
on conflict (key) do nothing;

-- 3. Seguridad a nivel de fila (Row Level Security)
alter table public.patient_assessments enable row level security;
alter table public.clinic_settings enable row level security;

-- Pacientes anónimos SOLO pueden insertar su propio pre-diagnóstico (nunca leer otros)
drop policy if exists "Anon can insert patient assessments" on public.patient_assessments;
create policy "Anon can insert patient assessments"
  on public.patient_assessments
  for insert
  to anon, authenticated
  with check (consent = true);

-- Solo el doctor autenticado puede leer, actualizar o borrar expedientes
drop policy if exists "Doctor can read all assessments" on public.patient_assessments;
create policy "Doctor can read all assessments"
  on public.patient_assessments
  for select
  to authenticated
  using (true);

drop policy if exists "Doctor can update assessments" on public.patient_assessments;
create policy "Doctor can update assessments"
  on public.patient_assessments
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Doctor can delete assessments" on public.patient_assessments;
create policy "Doctor can delete assessments"
  on public.patient_assessments
  for delete
  to authenticated
  using (true);

-- Todos pueden leer el aviso de próxima visita; solo el doctor autenticado lo edita
drop policy if exists "Public can read clinic settings" on public.clinic_settings;
create policy "Public can read clinic settings"
  on public.clinic_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Doctor can manage clinic settings" on public.clinic_settings;
create policy "Doctor can manage clinic settings"
  on public.clinic_settings
  for all
  to authenticated
  using (true)
  with check (true);

-- 4. Bucket privado para las 4 fotos faciales de cada paciente
insert into storage.buckets (id, name, public)
values ('patient-scans', 'patient-scans', false)
on conflict (id) do nothing;

-- Pacientes pueden subir sus 4 fotos al bucket privado
drop policy if exists "Anon can upload patient scan photos" on storage.objects;
create policy "Anon can upload patient scan photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'patient-scans');

-- Solo el doctor autenticado puede ver o eliminar fotos del bucket privado
drop policy if exists "Doctor can view patient scan photos" on storage.objects;
create policy "Doctor can view patient scan photos"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'patient-scans');

drop policy if exists "Doctor can delete patient scan photos" on storage.objects;
create policy "Doctor can delete patient scan photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'patient-scans');

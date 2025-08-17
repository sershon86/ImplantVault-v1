-- Patient linking: allow patients to read their own data

create table if not exists public.patient_access (
  patient_id uuid not null references public.patients(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text check (role in ('owner','caregiver')) not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (patient_id, user_id)
);

alter table public.patient_access enable row level security;

-- Surgeons can grant access for patients they created
create policy "patient_access surgeon insert" on public.patient_access
for insert
with check (
  public.is_role('surgeon') and exists (
    select 1 from public.patients p where p.id = patient_access.patient_id and p.created_by = auth.uid()
  )
);

-- Surgeons can view access rows for their patients
create policy "patient_access surgeon read" on public.patient_access
for select
using (
  public.is_role('surgeon') and exists (
    select 1 from public.patients p where p.id = patient_access.patient_id and p.created_by = auth.uid()
  )
);

-- Patients can read their own access rows
create policy "patient_access patient read self" on public.patient_access
for select
using (user_id = auth.uid());

-- Patients can read their own patient row via access
create policy "patients patient read self" on public.patients
for select
using (exists (
  select 1 from public.patient_access a
  where a.patient_id = patients.id and a.user_id = auth.uid()
));

-- Patients can read their own procedures
create policy "procedures patient read self" on public.procedures
for select
using (exists (
  select 1 from public.patient_access a
  where a.patient_id = procedures.patient_id and a.user_id = auth.uid()
));

-- Patients can read implants (via their procedures)
create policy "implants patient read self" on public.implants
for select
using (exists (
  select 1 from public.procedures pr
  join public.patient_access a on a.patient_id = pr.patient_id and a.user_id = auth.uid()
  where pr.id = implants.procedure_id
));

-- Patients can read knee/hip details via implant linkage
create policy "knee details patient read" on public.knee_implant_details
for select
using (exists (
  select 1 from public.implants i
  join public.procedures pr on pr.id = i.procedure_id
  join public.patient_access a on a.patient_id = pr.patient_id and a.user_id = auth.uid()
  where i.id = knee_implant_details.implant_id
));

create policy "hip details patient read" on public.hip_implant_details
for select
using (exists (
  select 1 from public.implants i
  join public.procedures pr on pr.id = i.procedure_id
  join public.patient_access a on a.patient_id = pr.patient_id and a.user_id = auth.uid()
  where i.id = hip_implant_details.implant_id
));

-- Patients can read radiographs for their procedures
create policy "radiographs patient read self" on public.radiographs
for select
using (exists (
  select 1 from public.procedures pr
  join public.patient_access a on a.patient_id = pr.patient_id and a.user_id = auth.uid()
  where pr.id = radiographs.procedure_id
));

-- Schema & RLS — see earlier explanation
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text check (role in ('surgeon','patient','admin')) not null default 'patient',
  created_at timestamptz not null default now()
);

create table if not exists public.surgeons (
  id uuid primary key references public.profiles(id) on delete cascade,
  npi text,
  facility_name text
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id),
  first_name text not null,
  last_name text not null,
  dob date not null,
  mrn text,
  created_at timestamptz not null default now()
);

create table if not exists public.procedures (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  surgeon_id uuid not null references public.profiles(id),
  facility text,
  side text check (side in ('left','right')) not null,
  type text check (type in ('knee','hip')) not null,
  surgery_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.implants (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid not null references public.procedures(id) on delete cascade,
  manufacturer text,
  model text,
  design text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.knee_implant_details (
  implant_id uuid primary key references public.implants(id) on delete cascade,
  femur_size text,
  tibia_size text,
  poly_size text,
  patella_size text,
  fixation_femur text check (fixation_femur in ('cemented','uncemented')),
  fixation_tibia text check (fixation_tibia in ('cemented','uncemented')),
  fixation_patella text check (fixation_patella in ('cemented','uncemented'))
);

create table if not exists public.hip_implant_details (
  implant_id uuid primary key references public.implants(id) on delete cascade,
  cup_manufacturer text,
  cup_model text,
  cup_size text,
  liner_size text,
  stem_manufacturer text,
  stem_model text,
  stem_size text,
  stem_offset text check (stem_offset in ('standard','high','coxa vara')),
  head_size text,
  head_length text
);

create table if not exists public.radiographs (
  id uuid primary key default gen_random_uuid(),
  procedure_id uuid not null references public.procedures(id) on delete cascade,
  kind text check (kind in ('AP','Lateral','Other')) not null,
  storage_key text not null,
  uploaded_by uuid not null references public.profiles(id),
  uploaded_at timestamptz not null default now(),
  checksum text
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  meta jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.procedures enable row level security;
alter table public.implants enable row level security;
alter table public.knee_implant_details enable row level security;
alter table public.hip_implant_details enable row level security;
alter table public.radiographs enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.is_role(check_role text)
returns boolean language sql stable as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = check_role);
$$;

create policy "profiles self view/update" on public.profiles
for select using (id = auth.uid())
with check (id = auth.uid());

create policy "patients surgeon read" on public.patients for select
using (public.is_role('surgeon') and created_by = auth.uid());
create policy "patients surgeon insert" on public.patients for insert
with check (public.is_role('surgeon') and created_by = auth.uid());
create policy "patients admin read" on public.patients for select
using (public.is_role('admin'));

create policy "procedures surgeon read" on public.procedures for select
using (public.is_role('surgeon') and surgeon_id = auth.uid());
create policy "procedures surgeon insert" on public.procedures for insert
with check (public.is_role('surgeon') and surgeon_id = auth.uid());
create policy "procedures admin read" on public.procedures for select
using (public.is_role('admin'));

create policy "implants surgeon read" on public.implants for select
using (public.is_role('surgeon') and exists (
  select 1 from public.procedures pr where pr.id = implants.procedure_id and pr.surgeon_id = auth.uid()
));
create policy "implants surgeon insert" on public.implants for insert
with check (public.is_role('surgeon') and exists (
  select 1 from public.procedures pr where pr.id = procedure_id and pr.surgeon_id = auth.uid()
));

create policy "knee details surgeon read" on public.knee_implant_details
for select using (exists (select 1 from public.implants i
                          join public.procedures pr on pr.id=i.procedure_id
                          where i.id = knee_implant_details.implant_id
                          and pr.surgeon_id = auth.uid()));
create policy "knee details surgeon upsert" on public.knee_implant_details
for insert with check (exists (select 1 from public.implants i
                               join public.procedures pr on pr.id=i.procedure_id
                               where i.id = knee_implant_details.implant_id
                               and pr.surgeon_id = auth.uid()))
, for update using (exists (select 1 from public.implants i
                            join public.procedures pr on pr.id=i.procedure_id
                            where i.id = knee_implant_details.implant_id
                            and pr.surgeon_id = auth.uid()));

create policy "hip details surgeon read" on public.hip_implant_details
for select using (exists (select 1 from public.implants i
                          join public.procedures pr on pr.id=i.procedure_id
                          where i.id = hip_implant_details.implant_id
                          and pr.surgeon_id = auth.uid()));
create policy "hip details surgeon upsert" on public.hip_implant_details
for insert with check (exists (select 1 from public.implants i
                               join public.procedures pr on pr.id=i.procedure_id
                               where i.id = hip_implant_details.implant_id
                               and pr.surgeon_id = auth.uid()))
, for update using (exists (select 1 from public.implants i
                            join public.procedures pr on pr.id=i.procedure_id
                            where i.id = hip_implant_details.implant_id
                            and pr.surgeon_id = auth.uid()));

create policy "radiographs surgeon read" on public.radiographs
for select using (exists (select 1 from public.procedures pr
                          where pr.id = radiographs.procedure_id
                          and pr.surgeon_id = auth.uid()));
create policy "radiographs surgeon insert" on public.radiographs
for insert with check (exists (select 1 from public.procedures pr
                               where pr.id = procedure_id
                               and pr.surgeon_id = auth.uid()));

create policy "audit admin read" on public.audit_logs
for select using (public.is_role('admin'));

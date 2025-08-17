-- Allow patients to read radiograph files for procedures of patients they can access.
-- NOTE: keep bucket 'radiographs' private.

create policy "patient read linked procedure files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'radiographs'
  and exists (
    select 1
    from public.procedures pr
    join public.patient_access a on a.patient_id = pr.patient_id and a.user_id = auth.uid()
    where pr.id = (regexp_matches(storage.objects.name, 'radiographs/([0-9a-f-]+)/', 'g'))[1]::uuid
  )
);

create policy "surgeon read own procedure files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'radiographs'
  and exists (
    select 1 from public.procedures pr
    where pr.id = (regexp_matches(storage.objects.name, 'radiographs/([0-9a-f-]+)/', 'g'))[1]::uuid
      and pr.surgeon_id = auth.uid()
  )
);

create policy "surgeon upload own procedure files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'radiographs'
  and exists (
    select 1 from public.procedures pr
    where pr.id = (regexp_matches(storage.objects.name, 'radiographs/([0-9a-f-]+)/', 'g'))[1]::uuid
      and pr.surgeon_id = auth.uid()
  )
);

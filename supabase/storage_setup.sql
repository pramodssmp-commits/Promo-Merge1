-- ==============================================================================
-- PromoMerge: Private Storage Bucket for Work Report Evidence
-- ==============================================================================

-- 1. Create a private bucket for work proof evidence
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'work-evidence',
  'work-evidence',
  false, -- Strictly PRIVATE: evidence is not publicly indexable or accessible
  10485760, -- 10MB maximum file size
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

-- 2. Storage RLS Policies
-- Worker can upload files into their own folder: work-evidence/{worker_id}/*
create policy "Workers can upload private evidence to their folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'work-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Worker can read their own evidence files
-- Provider can read evidence files if they own the corresponding listing
create policy "Workers and authorized Providers can read evidence"
on storage.objects for select
to authenticated
using (
  bucket_id = 'work-evidence'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.work_reports wr
      join public.listings l on l.id = wr.listing_id
      where wr.worker_id::text = (storage.foldername(name))[1]
      and l.provider_id = auth.uid()
    )
  )
);

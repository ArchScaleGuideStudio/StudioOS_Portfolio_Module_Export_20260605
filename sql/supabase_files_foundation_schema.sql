-- Studio/OS Files Foundation
-- Run this in Supabase SQL Editor after confirming the project is selected.
-- Purpose: real file storage + structured metadata + links to app records.

create extension if not exists pgcrypto;

-- Make sure the bucket used by the app exists and allows demo previews.
-- For live client data, change public=false later and switch the app to signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio-os-files', 'studio-os-files', true, 26214400, null)
on conflict (id) do update
set public = true,
    file_size_limit = 26214400,
    allowed_mime_types = null;

create table if not exists public.workspace_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null default 'khanna-case-20260508',
  project_id text,
  source_area text not null default 'general',
  file_category text not null default 'general'
    check (file_category in (
      'general',
      'drawing',
      'reference',
      'spec',
      'boq',
      'mom',
      'approval',
      'invoice',
      'estimate',
      'contract',
      'proposal',
      'form',
      'communication',
      'voice_note',
      'site_photo',
      'vendor',
      'homepage',
      'other'
    )),
  original_name text not null,
  display_name text not null,
  file_ext text,
  mime_type text,
  file_kind text not null default 'other'
    check (file_kind in ('image', 'video', 'audio', 'pdf', 'dwg', 'spreadsheet', 'document', 'archive', 'other')),
  size_bytes bigint not null default 0,
  storage_bucket text not null default 'studio-os-files',
  storage_path text not null,
  public_url text,
  preview_url text,
  thumbnail_url text,
  status text not null default 'active'
    check (status in ('active', 'archived', 'deleted')),
  tags text[] not null default '{}',
  description text,
  uploaded_by text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (storage_bucket, storage_path)
);

create table if not exists public.file_links (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null default 'khanna-case-20260508',
  project_id text,
  file_id uuid not null references public.workspace_files(id) on delete cascade,
  linked_type text not null
    check (linked_type in (
      'workspace',
      'project',
      'task',
      'checklist',
      'activity',
      'deliverable',
      'mom',
      'comm',
      'approval',
      'invoice',
      'estimate',
      'proposal',
      'form',
      'payment_milestone',
      'client',
      'vendor',
      'team_member',
      'homepage_card',
      'design_file',
      'other'
    )),
  linked_id text not null,
  relation_type text not null default 'attachment'
    check (relation_type in ('attachment', 'preview', 'source', 'output', 'cover', 'cover_image', 'reference', 'approval_file', 'invoice_pdf', 'estimate_pdf', 'contract_pdf', 'voice_note', 'other')),
  sort_order integer not null default 0,
  notes text,
  created_by text,
  created_at timestamptz not null default now(),
  unique (file_id, linked_type, linked_id, relation_type)
);

create table if not exists public.file_versions (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null default 'khanna-case-20260508',
  file_id uuid not null references public.workspace_files(id) on delete cascade,
  version_number integer not null default 1,
  storage_bucket text not null default 'studio-os-files',
  storage_path text not null,
  size_bytes bigint not null default 0,
  mime_type text,
  change_note text,
  created_by text,
  created_at timestamptz not null default now(),
  unique (file_id, version_number)
);

create table if not exists public.file_activity (
  id uuid primary key default gen_random_uuid(),
  workspace_id text not null default 'khanna-case-20260508',
  file_id uuid references public.workspace_files(id) on delete cascade,
  activity_type text not null default 'uploaded',
  activity_message text,
  actor_name text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists workspace_files_workspace_idx on public.workspace_files(workspace_id);
create index if not exists workspace_files_project_idx on public.workspace_files(project_id);
create index if not exists workspace_files_category_idx on public.workspace_files(file_category);
create index if not exists workspace_files_kind_idx on public.workspace_files(file_kind);
create index if not exists workspace_files_status_idx on public.workspace_files(status);
create index if not exists workspace_files_created_idx on public.workspace_files(created_at desc);
create index if not exists file_links_file_idx on public.file_links(file_id);
create index if not exists file_links_target_idx on public.file_links(linked_type, linked_id);
create index if not exists file_links_project_idx on public.file_links(project_id);

create or replace view public.workspace_file_library as
select
  f.id,
  f.workspace_id,
  f.project_id,
  f.source_area,
  f.file_category,
  f.display_name,
  f.original_name,
  f.file_kind,
  f.mime_type,
  f.size_bytes,
  f.storage_bucket,
  f.storage_path,
  f.public_url,
  f.preview_url,
  f.status,
  f.uploaded_by,
  f.created_at,
  coalesce(
    jsonb_agg(
      jsonb_build_object(
        'linked_type', l.linked_type,
        'linked_id', l.linked_id,
        'relation_type', l.relation_type,
        'project_id', l.project_id
      )
      order by l.created_at
    ) filter (where l.id is not null),
    '[]'::jsonb
  ) as links
from public.workspace_files f
left join public.file_links l on l.file_id = f.id
group by f.id;

-- Make the view obey the caller's RLS policies instead of bypassing them as the view owner.
-- Supabase Postgres supports this on current projects.
alter view public.workspace_file_library set (security_invoker = true);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workspace_files_touch_updated_at on public.workspace_files;
create trigger workspace_files_touch_updated_at
before update on public.workspace_files
for each row execute function public.touch_updated_at();

alter table public.workspace_files enable row level security;
alter table public.file_links enable row level security;
alter table public.file_versions enable row level security;
alter table public.file_activity enable row level security;

-- Demo policies for anon-key local app usage.
-- Tighten these to authenticated role policies before production/client rollout.
drop policy if exists "Allow anon read workspace files" on public.workspace_files;
drop policy if exists "Allow anon insert workspace files" on public.workspace_files;
drop policy if exists "Allow anon update workspace files" on public.workspace_files;
drop policy if exists "Allow anon delete workspace files" on public.workspace_files;
create policy "Allow anon read workspace files" on public.workspace_files for select to anon using (true);
create policy "Allow anon insert workspace files" on public.workspace_files for insert to anon with check (true);
create policy "Allow anon update workspace files" on public.workspace_files for update to anon using (true) with check (true);
create policy "Allow anon delete workspace files" on public.workspace_files for delete to anon using (true);

drop policy if exists "Allow anon read file links" on public.file_links;
drop policy if exists "Allow anon insert file links" on public.file_links;
drop policy if exists "Allow anon update file links" on public.file_links;
drop policy if exists "Allow anon delete file links" on public.file_links;
create policy "Allow anon read file links" on public.file_links for select to anon using (true);
create policy "Allow anon insert file links" on public.file_links for insert to anon with check (true);
create policy "Allow anon update file links" on public.file_links for update to anon using (true) with check (true);
create policy "Allow anon delete file links" on public.file_links for delete to anon using (true);

drop policy if exists "Allow anon read file versions" on public.file_versions;
drop policy if exists "Allow anon insert file versions" on public.file_versions;
create policy "Allow anon read file versions" on public.file_versions for select to anon using (true);
create policy "Allow anon insert file versions" on public.file_versions for insert to anon with check (true);

drop policy if exists "Allow anon read file activity" on public.file_activity;
drop policy if exists "Allow anon insert file activity" on public.file_activity;
create policy "Allow anon read file activity" on public.file_activity for select to anon using (true);
create policy "Allow anon insert file activity" on public.file_activity for insert to anon with check (true);

-- PostgREST/Supabase API visibility.
-- Without explicit grants, the app can see "table/view not found in schema cache"
-- even when the SQL object exists.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.workspace_files to anon, authenticated;
grant select, insert, update, delete on public.file_links to anon, authenticated;
grant select, insert on public.file_versions to anon, authenticated;
grant select, insert on public.file_activity to anon, authenticated;
grant select on public.workspace_file_library to anon, authenticated;

-- Storage object policies for the demo bucket.
drop policy if exists "Allow anon read studio files" on storage.objects;
drop policy if exists "Allow anon upload studio files" on storage.objects;
drop policy if exists "Allow anon update studio files" on storage.objects;
drop policy if exists "Allow anon delete studio files" on storage.objects;
create policy "Allow anon read studio files"
on storage.objects for select to anon, authenticated
using (bucket_id = 'studio-os-files');

create policy "Allow anon upload studio files"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'studio-os-files');

create policy "Allow anon update studio files"
on storage.objects for update to anon, authenticated
using (bucket_id = 'studio-os-files')
with check (bucket_id = 'studio-os-files');

create policy "Allow anon delete studio files"
on storage.objects for delete to anon, authenticated
using (bucket_id = 'studio-os-files');

-- Force Supabase/PostgREST to refresh the schema cache immediately.
notify pgrst, 'reload schema';

-- Quick SQL-side smoke check. This returns one row if the foundation exists.
select
  exists (select 1 from storage.buckets where id = 'studio-os-files') as bucket_exists,
  to_regclass('public.workspace_files') is not null as workspace_files_exists,
  to_regclass('public.file_links') is not null as file_links_exists,
  to_regclass('public.workspace_file_library') is not null as workspace_file_library_exists;

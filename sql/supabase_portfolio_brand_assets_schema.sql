-- StudioOS Portfolio / Brand Assets schema
-- Run in Supabase SQL Editor.
-- Storage bucket: portfolio-assets

insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

update storage.buckets
set public = true
where id = 'portfolio-assets';

create table if not exists public.portfolio_items (
  id text primary key,
  studio_id text not null default 'khanna-case-20260508',
  title text not null,
  project_name text,
  client_name text,
  project_category text,
  property_type text,
  service_type text,
  city_id text,
  city text,
  state_ut text,
  tier_category text,
  project_size text,
  year_completed text,
  short_writeup text,
  challenge text,
  solution text,
  outcome text,
  cover_image_url text,
  visibility_status text not null default 'Private',
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_assets (
  id text primary key,
  portfolio_item_id text not null references public.portfolio_items(id) on delete cascade,
  asset_type text not null check (asset_type in ('PDF', 'PPT', 'Video', 'Image', 'Brochure', 'Case Study', 'External Link')),
  file_name text,
  file_url text,
  external_url text,
  thumbnail_url text,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_tags (
  id text primary key,
  tag_name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_item_tags (
  id text primary key,
  portfolio_item_id text not null references public.portfolio_items(id) on delete cascade,
  tag_id text not null references public.portfolio_tags(id) on delete cascade,
  unique (portfolio_item_id, tag_id)
);

create table if not exists public.portfolio_share_links (
  id text primary key,
  portfolio_item_id text not null references public.portfolio_items(id) on delete cascade,
  token text not null unique,
  public_url text,
  is_active boolean not null default true,
  allow_download boolean not null default true,
  total_views integer not null default 0,
  unique_views integer not null default 0,
  last_viewed_at timestamptz,
  currently_viewing_count integer not null default 0,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_view_events (
  id text primary key,
  share_link_id text not null references public.portfolio_share_links(id) on delete cascade,
  portfolio_item_id text not null references public.portfolio_items(id) on delete cascade,
  visitor_id text,
  session_id text,
  device_type text,
  browser text,
  user_agent text,
  opened_at timestamptz not null default now(),
  last_activity_at timestamptz,
  closed_at timestamptz,
  duration_seconds integer not null default 0,
  is_currently_viewing boolean not null default false
);

create index if not exists idx_portfolio_items_studio on public.portfolio_items(studio_id);
create index if not exists idx_portfolio_items_filters on public.portfolio_items(project_category, property_type, service_type, city, tier_category);
create index if not exists idx_portfolio_assets_item on public.portfolio_assets(portfolio_item_id, display_order);
create index if not exists idx_portfolio_share_token on public.portfolio_share_links(token);
create index if not exists idx_portfolio_view_events_link on public.portfolio_view_events(share_link_id, opened_at desc);

alter table public.portfolio_items enable row level security;
alter table public.portfolio_assets enable row level security;
alter table public.portfolio_tags enable row level security;
alter table public.portfolio_item_tags enable row level security;
alter table public.portfolio_share_links enable row level security;
alter table public.portfolio_view_events enable row level security;

-- Demo-friendly policies for the current StudioOS anon-key app.
-- Tighten these when user auth roles are introduced.
drop policy if exists "portfolio_items_demo_all" on public.portfolio_items;
create policy "portfolio_items_demo_all" on public.portfolio_items for all using (true) with check (true);

drop policy if exists "portfolio_assets_demo_all" on public.portfolio_assets;
create policy "portfolio_assets_demo_all" on public.portfolio_assets for all using (true) with check (true);

drop policy if exists "portfolio_tags_demo_all" on public.portfolio_tags;
create policy "portfolio_tags_demo_all" on public.portfolio_tags for all using (true) with check (true);

drop policy if exists "portfolio_item_tags_demo_all" on public.portfolio_item_tags;
create policy "portfolio_item_tags_demo_all" on public.portfolio_item_tags for all using (true) with check (true);

drop policy if exists "portfolio_share_links_demo_all" on public.portfolio_share_links;
create policy "portfolio_share_links_demo_all" on public.portfolio_share_links for all using (true) with check (true);

drop policy if exists "portfolio_view_events_demo_all" on public.portfolio_view_events;
create policy "portfolio_view_events_demo_all" on public.portfolio_view_events for all using (true) with check (true);

-- Folder convention for uploads:
-- portfolio-assets/{studio_id}/{portfolio_item_id}/images
-- portfolio-assets/{studio_id}/{portfolio_item_id}/pdfs
-- portfolio-assets/{studio_id}/{portfolio_item_id}/videos
-- portfolio-assets/{studio_id}/{portfolio_item_id}/ppts

drop policy if exists "portfolio_assets_storage_demo_read" on storage.objects;
create policy "portfolio_assets_storage_demo_read"
on storage.objects for select
using (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_storage_demo_insert" on storage.objects;
create policy "portfolio_assets_storage_demo_insert"
on storage.objects for insert
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_storage_demo_update" on storage.objects;
create policy "portfolio_assets_storage_demo_update"
on storage.objects for update
using (bucket_id = 'portfolio-assets')
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_storage_demo_delete" on storage.objects;
create policy "portfolio_assets_storage_demo_delete"
on storage.objects for delete
using (bucket_id = 'portfolio-assets');

select
  exists (select 1 from storage.buckets where id = 'portfolio-assets') as portfolio_assets_bucket_exists,
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'portfolio_items') as portfolio_items_exists,
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'portfolio_assets') as portfolio_assets_table_exists,
  exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'portfolio_assets_storage_demo_insert') as upload_policy_exists,
  exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'portfolio_assets_storage_demo_delete') as delete_policy_exists;

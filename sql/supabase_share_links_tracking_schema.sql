-- Studio/OS Part 2: Shareable Trackable Public Viewing Links
-- Run in Supabase SQL editor for project jfcprtthiwegxfimrswt.

create table if not exists public.share_links (
  id text primary key,
  document_type text not null check (document_type in ('invoice', 'estimate', 'proposal', 'form')),
  document_id text not null,
  token text not null unique,
  public_url text not null,
  created_by text,
  is_active boolean not null default true,
  allow_download boolean not null default true,
  expires_at timestamptz,
  total_views integer not null default 0,
  unique_views integer not null default 0,
  last_viewed_at timestamptz,
  currently_viewing_count integer not null default 0,
  document_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_view_events (
  id text primary key,
  share_link_id text not null references public.share_links(id) on delete cascade,
  document_type text not null check (document_type in ('invoice', 'estimate', 'proposal', 'form')),
  document_id text not null,
  visitor_id text not null,
  session_id text not null,
  ip_address inet,
  user_agent text,
  device_type text,
  browser text,
  opened_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  closed_at timestamptz,
  view_duration_seconds integer not null default 0,
  is_currently_viewing boolean not null default true
);

create table if not exists public.document_share_activity (
  id uuid primary key default gen_random_uuid(),
  share_link_id text not null references public.share_links(id) on delete cascade,
  activity_type text not null,
  activity_message text,
  created_at timestamptz not null default now()
);

create index if not exists share_links_token_idx on public.share_links(token);
create index if not exists share_links_document_idx on public.share_links(document_type, document_id);
create index if not exists document_view_events_link_idx on public.document_view_events(share_link_id);
create index if not exists document_view_events_unique_idx on public.document_view_events(share_link_id, visitor_id);
create index if not exists document_view_events_current_idx on public.document_view_events(share_link_id, is_currently_viewing);

alter table public.share_links enable row level security;
alter table public.document_view_events enable row level security;
alter table public.document_share_activity enable row level security;

drop policy if exists "Allow anon read active share links" on public.share_links;
drop policy if exists "Allow anon create share links" on public.share_links;
drop policy if exists "Allow anon update share link tracking" on public.share_links;
drop policy if exists "Allow anon insert document view events" on public.document_view_events;
drop policy if exists "Allow anon update own view events" on public.document_view_events;
drop policy if exists "Allow anon read document view events" on public.document_view_events;
drop policy if exists "Allow anon read share activity" on public.document_share_activity;
drop policy if exists "Allow anon insert share activity" on public.document_share_activity;

create policy "Allow anon read active share links"
on public.share_links for select
to anon
using (true);

create policy "Allow anon create share links"
on public.share_links for insert
to anon
with check (true);

create policy "Allow anon update share link tracking"
on public.share_links for update
to anon
using (true)
with check (true);

create policy "Allow anon insert document view events"
on public.document_view_events for insert
to anon
with check (true);

create policy "Allow anon update own view events"
on public.document_view_events for update
to anon
using (true)
with check (true);

create policy "Allow anon read document view events"
on public.document_view_events for select
to anon
using (true);

create policy "Allow anon read share activity"
on public.document_share_activity for select
to anon
using (true);

create policy "Allow anon insert share activity"
on public.document_share_activity for insert
to anon
with check (true);

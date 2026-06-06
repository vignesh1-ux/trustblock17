create extension if not exists "pgcrypto";

create schema if not exists private;

create type public.trustblock_role as enum (
  'President',
  'Vice President',
  'Secretary',
  'Treasurer',
  'Floor Incharge',
  'Owner',
  'Tenant',
  'Security',
  'Worker',
  'Auditor'
);

create table public.floors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.trustblock_role not null default 'Owner',
  phone text,
  floor_id uuid references public.floors(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.houses (
  id uuid primary key default gen_random_uuid(),
  house_number text not null unique,
  floor_id uuid not null references public.floors(id),
  owner_id uuid references public.profiles(id),
  tenant_id uuid references public.profiles(id),
  occupancy_status text not null default 'Owner Occupied',
  created_at timestamptz not null default now()
);

create table public.committee_members (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id),
  name text not null,
  role public.trustblock_role not null,
  floor_id uuid references public.floors(id),
  responsibility text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  expected_amount integer not null check (expected_amount >= 0),
  collected_amount integer not null default 0 check (collected_amount >= 0),
  pending_amount integer generated always as (greatest(expected_amount - collected_amount, 0)) stored,
  collection_month date not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections(id) on delete cascade,
  house_id uuid not null references public.houses(id),
  amount integer not null check (amount >= 0),
  status text not null default 'Pending',
  proof_path text,
  receipt_number text,
  paid_at timestamptz,
  marked_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  amount integer not null check (amount >= 0),
  paid_to text not null,
  expense_date date not null,
  approved_by text not null,
  fund_used text not null,
  status text not null default 'Pending',
  category text not null,
  floor_id uuid references public.floors(id),
  bill_path text,
  photo_path text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  house_id uuid references public.houses(id),
  floor_id uuid references public.floors(id),
  title text not null,
  category text not null,
  message text,
  priority text not null default 'Normal',
  status text not null default 'New',
  assigned_to uuid references public.profiles(id),
  photo_path text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  notice_type text not null,
  attachment_path text,
  posted_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  name text not null,
  phone text,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.visitors (
  id uuid primary key default gen_random_uuid(),
  visitor_type text not null,
  house_id uuid references public.houses(id),
  visitor_name text,
  status text not null default 'Inside',
  entered_at timestamptz not null default now(),
  left_at timestamptz,
  recorded_by uuid references public.profiles(id)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  actor_id uuid references public.profiles(id),
  actor_role public.trustblock_role,
  table_name text,
  row_id uuid,
  created_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  path text not null,
  owner_id uuid references public.profiles(id),
  related_table text,
  related_id uuid,
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create or replace function private.current_role()
returns public.trustblock_role
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function private.current_floor_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select floor_id from public.profiles where id = auth.uid()
$$;

create or replace function private.current_house_ids()
returns uuid[]
language sql
security definer
set search_path = public
stable
as $$
  select array_agg(id)
  from public.houses
  where owner_id = auth.uid() or tenant_id = auth.uid()
$$;

alter table public.floors enable row level security;
alter table public.profiles enable row level security;
alter table public.houses enable row level security;
alter table public.committee_members enable row level security;
alter table public.collections enable row level security;
alter table public.payments enable row level security;
alter table public.expenses enable row level security;
alter table public.complaints enable row level security;
alter table public.announcements enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.visitors enable row level security;
alter table public.audit_logs enable row level security;
alter table public.attachments enable row level security;
alter table public.settings enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.floors, public.committee_members, public.announcements, public.emergency_contacts to anon;

create policy "public read floors" on public.floors for select to anon, authenticated using (true);
create policy "committee visible" on public.committee_members for select to anon, authenticated using (active = true);
create policy "notices visible" on public.announcements for select to anon, authenticated using (true);
create policy "emergency contacts visible" on public.emergency_contacts for select to anon, authenticated using (visible = true);

create policy "own profile read" on public.profiles for select to authenticated
using ((select auth.uid()) = id or private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor'));
create policy "own profile update" on public.profiles for update to authenticated
using ((select auth.uid()) = id or private.current_role() = 'President')
with check ((select auth.uid()) = id or private.current_role() = 'President');

create policy "houses visible by role" on public.houses for select to authenticated
using (
  private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor')
  or owner_id = (select auth.uid())
  or tenant_id = (select auth.uid())
  or floor_id = private.current_floor_id()
);

create policy "finance read" on public.collections for select to authenticated
using (private.current_role() in ('President','Vice President','Secretary','Treasurer','Floor Incharge','Owner','Tenant','Auditor'));
create policy "finance write" on public.collections for all to authenticated
using (private.current_role() in ('President','Treasurer'))
with check (private.current_role() in ('President','Treasurer'));

create policy "payments read" on public.payments for select to authenticated
using (
  private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor')
  or house_id = any(coalesce(private.current_house_ids(), '{}'))
);
create policy "payments write" on public.payments for all to authenticated
using (private.current_role() in ('President','Treasurer'))
with check (private.current_role() in ('President','Treasurer'));

create policy "approved expenses visible" on public.expenses for select to authenticated
using (
  status = 'Approved'
  or private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor')
  or floor_id = private.current_floor_id()
);
create policy "expenses write" on public.expenses for all to authenticated
using (private.current_role() in ('President','Treasurer','Floor Incharge'))
with check (private.current_role() in ('President','Treasurer','Floor Incharge'));

create policy "complaints visible" on public.complaints for select to authenticated
using (
  private.current_role() in ('President','Vice President','Secretary','Auditor')
  or created_by = (select auth.uid())
  or assigned_to = (select auth.uid())
  or house_id = any(coalesce(private.current_house_ids(), '{}'))
  or floor_id = private.current_floor_id()
);
create policy "residents create complaints" on public.complaints for insert to authenticated
with check (created_by = (select auth.uid()));
create policy "complaint updates by assigned or leaders" on public.complaints for update to authenticated
using (assigned_to = (select auth.uid()) or private.current_role() in ('President','Secretary','Floor Incharge'))
with check (assigned_to = (select auth.uid()) or private.current_role() in ('President','Secretary','Floor Incharge'));

create policy "visitors read" on public.visitors for select to authenticated
using (
  private.current_role() in ('President','Vice President','Secretary','Security','Auditor')
  or house_id = any(coalesce(private.current_house_ids(), '{}'))
);
create policy "security writes visitors" on public.visitors for all to authenticated
using (private.current_role() in ('Security','President','Secretary'))
with check (private.current_role() in ('Security','President','Secretary'));

create policy "audit read leaders" on public.audit_logs for select to authenticated
using (private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor'));

create policy "attachments read linked owner or leaders" on public.attachments for select to authenticated
using (owner_id = (select auth.uid()) or private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor'));
create policy "attachments own upload" on public.attachments for insert to authenticated
with check (owner_id = (select auth.uid()) or private.current_role() in ('President','Secretary','Treasurer','Floor Incharge','Security','Worker'));

create policy "settings read leaders" on public.settings for select to authenticated
using (private.current_role() in ('President','Vice President','Secretary','Treasurer','Auditor'));
create policy "settings write president" on public.settings for all to authenticated
using (private.current_role() = 'President')
with check (private.current_role() = 'President');

insert into storage.buckets (id, name, public)
values
  ('payment-proofs', 'payment-proofs', false),
  ('expense-bills', 'expense-bills', false),
  ('expense-photos', 'expense-photos', false),
  ('complaint-photos', 'complaint-photos', false),
  ('announcement-attachments', 'announcement-attachments', false)
on conflict (id) do nothing;

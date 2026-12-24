-- ============================================================================
-- NEXLAB Studio — Optional Supabase PostgreSQL Schema & Storage Policies
-- Run this script in your Supabase SQL Editor if migrating from the built-in
-- SQLite backend to Supabase.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Enquiries Table
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  category text not null,
  project_title text not null,
  description text not null,
  expected_outcome text not null,
  has_existing_assets text not null default 'no',
  project_type text not null,
  scope_type text not null,
  components_needed text not null,
  physical_delivery text not null,
  preferred_tech text,
  budget_range text not null,
  timeline text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  organization text,
  status text not null default 'new' check (
    status in ('new', 'reviewing', 'quoted', 'in_progress', 'completed', 'archived')
  ),
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_ref on public.enquiries(reference_id);
create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_enquiries_created_at on public.enquiries(created_at desc);

-- 2. Attachments Table
create table if not exists public.enquiry_attachments (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  original_name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes integer not null,
  created_at timestamptz not null default now()
);

-- 3. Email Delivery Logs Table
create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete set null,
  recipient text not null,
  email_type text not null check (email_type in ('admin_alert', 'customer_ack')),
  subject text not null,
  status text not null check (status in ('sent', 'failed', 'skipped_unconfigured')),
  error_message text,
  created_at timestamptz not null default now()
);

-- 4. Row Level Security (Deny public reads; service role handles API operations)
alter table public.enquiries enable row level security;
alter table public.enquiry_attachments enable row level security;
alter table public.email_logs enable row level security;

create policy "Authenticated admins can manage enquiries"
  on public.enquiries for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated admins can view attachments"
  on public.enquiry_attachments for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated admins can view email logs"
  on public.email_logs for select
  to authenticated
  using (true);

-- 5. Private Storage Bucket for Attachments
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'nexlab-attachments',
  'nexlab-attachments',
  false,
  10485760,
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/zip',
    'text/plain'
  ]
)
on conflict (id) do nothing;

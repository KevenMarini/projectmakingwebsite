-- ============================================================================
-- ProjectJr — Migration v2: Sub-Admin Claiming, Drop-Down Pool & Transfers
-- Run this in Supabase Dashboard → SQL Editor → New Query → Run
-- Safe to run multiple times (idempotent).
-- ============================================================================

alter table public.enquiries
  add column if not exists pool_status text not null default 'available';

alter table public.enquiries
  add column if not exists assigned_admin_id bigint references public.admins(id) on delete set null;

alter table public.enquiries
  add column if not exists assigned_admin_username text default '';

alter table public.enquiries
  add column if not exists assigned_admin_name text default '';

alter table public.enquiries
  add column if not exists assigned_at timestamptz;

alter table public.enquiries
  add column if not exists dropped_by_username text default '';

alter table public.enquiries
  add column if not exists dropped_reason text default '';

alter table public.enquiries
  add column if not exists transfer_to_admin_id bigint references public.admins(id) on delete set null;

alter table public.enquiries
  add column if not exists transfer_to_username text default '';

alter table public.enquiries
  add column if not exists transfer_to_name text default '';

alter table public.enquiries
  add column if not exists transfer_note text default '';

create index if not exists idx_enquiries_pool_status on public.enquiries(pool_status);
create index if not exists idx_enquiries_assigned_admin on public.enquiries(assigned_admin_id);
create index if not exists idx_enquiries_transfer_to on public.enquiries(transfer_to_admin_id);

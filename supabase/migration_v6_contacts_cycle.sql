-- ============================================================================
-- ProjectJr — Migration v6: Admin Contact Details + Cyclic Manager Assignment
-- Run in Supabase Dashboard → SQL Editor → New Query → Run
-- Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Sub-Admin & Manager Admin contact info and available discussion hours
alter table public.admins
  add column if not exists phone text default '',
  add column if not exists email text default '',
  add column if not exists free_hours text default '';

-- 2. Round-robin assigned Manager Admin on each enquiry
alter table public.enquiries
  add column if not exists assigned_manager_id bigint references public.admins(id) on delete set null,
  add column if not exists assigned_manager_username text default '',
  add column if not exists assigned_manager_name text default '';

create index if not exists idx_enquiries_manager on public.enquiries(assigned_manager_id);

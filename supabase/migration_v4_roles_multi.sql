-- ============================================================================
-- ProjectJr — Migration v4: Manager Admin Role + Multi-School/Multi-Area Arrays
-- Run in Supabase Dashboard → SQL Editor → New Query → Run
-- Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Allow 'manager' role in admins table
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins
  add constraint admins_role_check check (role in ('main', 'manager', 'admin'));

-- 2. Add multi-school/college and multi-area arrays on admins
alter table public.admins
  add column if not exists institutions_json jsonb not null default '[]'::jsonb,
  add column if not exists areas_json jsonb not null default '[]'::jsonb;

-- ============================================================================
-- ProjectJr — Migration v7: Optional Drive/Cloud Link + 2 MB File Upload Limit
-- Run in Supabase Dashboard → SQL Editor → New Query → Run
-- Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Optional Google Drive / Cloud link on enquiries
alter table public.enquiries
  add column if not exists drive_link text default '';

-- 2. Enforce 2 MB per-file limit on the Supabase Storage bucket
update storage.buckets
  set file_size_limit = 2097152
  where id = 'projectjr-attachments';

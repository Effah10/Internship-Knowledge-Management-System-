-- Run in Supabase SQL editor if `profiles` was created without `email`.
alter table public.profiles
  add column if not exists email text;

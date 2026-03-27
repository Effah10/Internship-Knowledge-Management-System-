create table if not exists public.resource_submissions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  file_url text not null,
  file_type text not null,
  submitted_by uuid references public.profiles (id),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

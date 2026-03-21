create table if not exists public.profiles (
  id uuid primary key,
  full_name text,
  number text,
  class_name text,
  year_group text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.knowledge_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_id text not null,
  category_name text not null,
  summary text not null,
  content text not null,
  updated_at date not null,
  read_time text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null,
  location text not null,
  previous_internship_acceptance text not null,
  notes text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  type text not null,
  href text not null,
  action_label text not null,
  storage_path text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  published_at date not null,
  pinned boolean not null default false,
  important boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  company text not null,
  role text not null,
  lessons_learnt text not null,
  challenges_faced text not null,
  advice text not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('templates', 'templates', true)
on conflict (id) do nothing;

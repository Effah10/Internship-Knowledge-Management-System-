alter table public.resource_submissions
  add column if not exists published_template_id uuid references public.templates (id) on delete set null;

create index if not exists resource_submissions_published_template_id_idx
  on public.resource_submissions (published_template_id)
  where published_template_id is not null;

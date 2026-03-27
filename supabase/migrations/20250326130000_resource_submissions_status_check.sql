-- Allow consistent review statuses (student flow uses pending; admin sets approved/rejected)
alter table public.resource_submissions
  drop constraint if exists resource_submissions_status_check;

alter table public.resource_submissions
  add constraint resource_submissions_status_check
  check (status in ('pending', 'approved', 'rejected'));

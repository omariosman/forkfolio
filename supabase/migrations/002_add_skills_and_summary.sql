-- Add missing columns to cvs table
alter table public.cvs
  add column if not exists skills jsonb default '[]'::jsonb,
  add column if not exists summary text;

-- Add missing columns to cv_repositories table
alter table public.cv_repositories
  add column if not exists description text,
  add column if not exists language text,
  add column if not exists stars int,
  add column if not exists topics jsonb default '[]'::jsonb,
  add column if not exists extracted_skills jsonb default '[]'::jsonb;

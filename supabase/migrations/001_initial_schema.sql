-- Create profiles table (linked to auth.users)
-- Using gen_random_uuid() which is Supabase's preferred method
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  github_username text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create CVs table
create table public.cvs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create CV Repositories table
create table public.cv_repositories (
  id uuid default gen_random_uuid() primary key,
  cv_id uuid references public.cvs on delete cascade not null,
  repo_url text not null,
  repo_name text,
  repo_owner text,
  readme_content text,
  extracted_data jsonb default '{}'::jsonb,
  order_index int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.cvs enable row level security;
alter table public.cv_repositories enable row level security;

-- RLS Policies for profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- RLS Policies for CVs
create policy "Users can manage own CVs" on public.cvs
  for all using (auth.uid() = user_id);

-- RLS Policies for CV Repositories
create policy "Users can manage own CV repositories" on public.cv_repositories
  for all using (
    exists (
      select 1 from public.cvs
      where cvs.id = cv_repositories.cv_id
      and cvs.user_id = auth.uid()
    )
  );

-- Create indexes for performance
create index cvs_user_id_idx on public.cvs(user_id);
create index cv_repositories_cv_id_idx on public.cv_repositories(cv_id);
create index cv_repositories_order_idx on public.cv_repositories(cv_id, order_index);
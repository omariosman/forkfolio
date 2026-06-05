# Data Model: GitHub CV Builder (Supabase)

## Entities

### Profile

Represents user profile data linked to Supabase Auth.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | uuid | Primary Key, FK → auth.users | Unique identifier |
| full_name | text | Nullable | User's display name |
| github_username | text | Nullable | GitHub username |
| avatar_url | text | Nullable | Profile avatar URL |
| updated_at | timestamptz | Not Null, Default now | Last update timestamp |

**Relationships**: One-to-one with auth.users

---

### CV

Represents a CV document created by a user.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | uuid | Primary Key, Default gen_random_uuid() | Unique identifier |
| user_id | uuid | FK → auth.users, Not Null | Owner of the CV |
| title | text | Not Null | User-defined CV name |
| description | text | Nullable | CV description |
| created_at | timestamptz | Not Null, Default now | Creation timestamp |
| updated_at | timestamptz | Not Null, Default now | Last update timestamp |

**Relationships**: 
- Many-to-one with auth.users
- One-to-many with CV Repositories

---

### CV Repository

Represents a GitHub repository linked to a CV.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | uuid | Primary Key, Default gen_random_uuid() | Unique identifier |
| cv_id | uuid | FK → public.cvs, Not Null | Parent CV |
| repo_url | text | Not Null | GitHub repository URL |
| repo_name | text | Nullable | Repository name |
| repo_owner | text | Nullable | Repository owner |
| readme_content | text | Nullable | Raw README markdown |
| extracted_data | jsonb | Default '{}' | Languages, frameworks, tools, skills |
| order_index | int | Default 0 | Display order |
| created_at | timestamptz | Not Null, Default now | Creation timestamp |

**Relationships**: 
- Many-to-one with CV

---

## Database Schema (Supabase SQL)

```sql
-- Profiles
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  github_username text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- CVs
create table public.cvs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- CV Repositories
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

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.cvs enable row level security;
alter table public.cv_repositories enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can manage own CVs" on public.cvs
  for all using (auth.uid() = user_id);

create policy "Users can manage own CV repositories" on public.cv_repositories
  for all using (
    exists (
      select 1 from public.cvs
      where cvs.id = cv_repositories.cv_id
      and cvs.user_id = auth.uid()
    )
  );

-- Indexes
create index cvs_user_id_idx on public.cvs(user_id);
create index cv_repositories_cv_id_idx on public.cv_repositories(cv_id);
create index cv_repositories_order_idx on public.cv_repositories(cv_id, order_index);
```

## Validation Rules

| Entity | Rule |
|--------|------|
| CV.title | Required, 1-100 characters |
| CV.user_id | Must reference existing auth.users |
| CV Repository.repo_url | Must be valid GitHub URL format |
| CV Repository.extracted_data | Valid JSON object |

## Extracted Data Schema (jsonb)

```json
{
  "languages": ["JavaScript", "TypeScript", "Python"],
  "frameworks": ["React", "Next.js", "Express"],
  "tools": ["Git", "Docker", "PostgreSQL"],
  "skills": ["REST APIs", "TDD", "CI/CD"],
  "projects": [
    {
      "name": "Project Name",
      "description": "Project description",
      "url": "https://github.com/..."
    }
  ]
}
```

## Indexes

| Table | Index | Purpose |
|-------|-------|---------|
| CVs | user_id | Fast retrieval of user's CVs |
| CV Repository | cv_id | Fast retrieval of CV's repositories |
| CV Repository | cv_id, order_index | Ordered retrieval |
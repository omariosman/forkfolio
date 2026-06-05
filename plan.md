# Technical Implementation Plan: GitHub CV Builder

**Feature Branch**: `[001-github-cv-builder]`

**Created**: 2026-05-18

**Target Stack**:
- **Framework**: Next.js 14 (App Router + Server Actions)
- **Authentication**: Supabase Auth (email/password)
- **Database**: Supabase PostgreSQL
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React Server Components + minimal client state (Zustand or React hooks)
- **Form Handling**: React Hook Form + Zod
- **Markdown Parsing / AI Extraction**: Marked + custom regex + LLM (Minimax or Grok via API) as fallback
- **PDF Generation**: @react-pdf/renderer (for beautiful preview + download) + plain text fallback for strict ATS
- **GitHub Integration**: GitHub REST API (public repos only)

---

## 1. Project Architecture
app/
├── (auth)/                  # Protected routes
│   ├── dashboard/
│   ├── cv/
│   │   ├── new/
│   │   ├── [id]/
│   │   └── edit/
├── api/                     # Route handlers if needed
├── components/
│   ├── ui/                  # shadcn components
│   ├── cv/                  # CV-specific
│   └── github/
lib/
├── supabase/                # Client & server clients
├── github/                  # GitHub fetch & parse logic
├── cv/                      # CV extraction, processing, generation
├── utils/
└── types/
text**Rendering Strategy**:
- Server Components by default
- Client Components only for interactive parts (forms, preview, drag-drop)

---

## 2. Database Schema (Supabase)

### Tables

```sql
-- Users (managed by Supabase Auth)
profiles (optional extension)
  id uuid references auth.users
  full_name text
  github_username text
  created_at timestamp

cvs
  id uuid primary key default uuid_generate_v4()
  user_id uuid references auth.users not null
  title text not null
  repositories jsonb[] or separate table (recommended)
  extracted_data jsonb          -- skills, languages, projects, etc.
  custom_data jsonb             -- user overrides
  created_at timestamp
  updated_at timestamp

cv_repositories
  id uuid primary key
  cv_id uuid references cvs
  repo_url text not null
  repo_name text
  readme_content text
  extracted_skills jsonb        -- {languages: [], frameworks: [], tools: [], skills: []}
  order_index int
RLS Policies:

All tables: auth.uid() = user_id
Enable Row Level Security


3. Core Features Implementation Plan
Phase 1: Authentication & Layout (P0)

Supabase Auth setup (@supabase/auth-helpers-nextjs or new supabase/ssr)
Protected route middleware / layout
Login / Register pages with nice UX
Dashboard layout with sidebar

Phase 2: CV Creation Flow (P1)

CV New Page
Form: CV Title + multiple repo URL inputs (dynamic add/remove)
URL validation (regex + optional live check)

GitHub Fetch Service (lib/github/fetcher.ts)
Validate public repo
Fetch README.md via https://raw.githubusercontent.com/...
Fallback: GitHub API for repo metadata + languages
Handle rate limits (exponential backoff + user-friendly message)

Extraction Engine (lib/cv/extractor.ts)
Primary: Regex + keyword lists for common languages/frameworks/tools
Secondary: Prompt-based extraction using Minimax API (or Grok) for high-quality results
Output schema:TypeScript{
  languages: string[],
  frameworks: string[],
  tools: string[],
  skills: string[],
  projects: Array<{name: string, description: string, url: string}>
}

Review & Edit Screen
Editable chips for skills/languages
Drag & drop reordering
Manual additions


Phase 3: CV Management (P2)

Dashboard: Grid/List of CVs with title, last updated, # of repos
Edit flow reuses creation components
Delete with confirmation

Phase 4: Preview & Download (P1)
Two output formats:

ATS-Optimized → Plain text / Markdown → PDF via react-pdf with strict formatting (standard fonts, no tables/images, proper headings)
Beautiful Preview → @react-pdf/renderer component with nice layout

Preview Page:

Live React component preview (what you see is what you get)
Side-by-side or tabbed (Preview | Raw Data)

Download Options:

ATS PDF (primary)
JSON Resume format (bonus)
Markdown


4. Key Technical Decisions

Server Actions for all mutations (create/update CV, fetch repo)
Optimistic updates on dashboard
Caching: GitHub README cache per repo (Supabase) for 24h to reduce API calls
Rate Limiting: Implement basic client + server-side protection
Error Boundaries & Toast notifications (Sonner)
Loading States: Skeleton loaders everywhere


5. Component Breakdown
Core Components:

RepoInputList (dynamic)
SkillChipEditor
CVPreview (PDF viewer + React version)
CVCard
ExtractionResultPanel


6. Edge Cases & Resilience

No README → graceful fallback + message
Private repo → clear error ("Only public repositories supported in v1")
GitHub rate limit → cached data + polite message + retry button
Large READMEs → truncation + smart parsing
Network errors → retry logic
Invalid URL formats → real-time validation


7. Testing Strategy

Unit: Extraction logic, URL validation
Integration: Full CV creation flow (Playwright or Vitest)
Manual: All User Stories from spec.md
ATS Validation: Test downloaded PDFs with common ATS simulators


8. Future Enhancements (Post v1)

Private repo support (GitHub OAuth)
Direct GitHub account connection (list user repos)
AI-powered CV tailoring per job description
Template system
Export to JSON Resume standard + LinkedIn


9. Implementation Order (Recommended)

Supabase project setup + Auth flows
Dashboard + CV list CRUD
Single repo fetch + extraction
Multi-repo CV creation + editing
Preview + ATS PDF download
Polish, error handling, loading states
Testing & edge cases


Next Step: Start with Supabase initialization and authentication scaffolding.
This plan directly maps to every requirement in spec.md while staying pragmatic for vibe coding with Next.js 14 + Supabase.
textThis `plan.md` is ready to be dropped into your project and used by **spec-kit**. It gives you a clear, production-minded technical blueprint while staying aligned with your vibe-coding style. Let me know if you want me to generate the initial file structure or specific component starters next.update the plan.md so that we use supabase for database as well. please give me your response in a canvas so that i can copy it easiy. i want to use supabase-cli to migrate the tables right away from my device locally to supabase project. i need to install supbase-cliMarkdown# Technical Implementation Plan: GitHub CV Builder

**Feature Branch**: `[001-github-cv-builder]`

**Created**: 2026-05-18

**Target Stack**:
- **Framework**: Next.js 14 (App Router + Server Actions)
- **Backend & Database**: Supabase (Auth + PostgreSQL + Row Level Security)
- **Styling**: Tailwind CSS + shadcn/ui
- **Form Handling**: React Hook Form + Zod
- **State Management**: Server Components + minimal client state
- **PDF Generation**: @react-pdf/renderer (beautiful preview) + plain text ATS fallback
- **GitHub Integration**: GitHub Raw + REST API (public only)

---

## 1. Project Setup & Supabase Configuration

### Local Development Setup

1. **Install Supabase CLI** (for local migrations)
   ```bash
   # For macOS
   brew install supabase/tap/supabase

   # For Windows (PowerShell)
   scoop install supabase

   # Or use npm
   npm install -g supabase

Initialize Supabase in projectBashsupabase init
supabase login
supabase link --project-ref YOUR_PROJECT_REF
Start local Supabase (optional but recommended)Bashsupabase start


2. Database Schema (Supabase PostgreSQL)
Create migrations using Supabase CLI.
File: supabase/migrations/001_initial_schema.sql
SQL-- Enable extensions
create extension if not exists "uuid-ossp";

-- Profiles (optional but recommended)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  github_username text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- CVs Table
create table public.cvs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- CV Repositories
create table public.cv_repositories (
  id uuid default uuid_generate_v4() primary key,
  cv_id uuid references public.cvs on delete cascade not null,
  repo_url text not null,
  repo_name text,
  repo_owner text,
  readme_content text,
  extracted_data jsonb default '{}'::jsonb, -- languages, frameworks, tools, skills, etc.
  order_index int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.cvs enable row level security;
alter table public.cv_repositories enable row level security;

-- RLS Policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can manage own CVs" on public.cvs 
  for all using (auth.uid() = user_id);

create policy "Users can manage own CV repositories" on public.cv_repositories 
  for all using (exists (
    select 1 from public.cvs 
    where cvs.id = cv_repositories.cv_id 
    and cvs.user_id = auth.uid()
  ));
Apply migrations:
Bashsupabase db push
# or for local → remote
supabase db push --linked

3. Architecture
textapp/
├── (auth)/                  # Protected routes group
│   ├── dashboard/
│   ├── cvs/
│   │   ├── new/
│   │   ├── [cvId]/
│   │   └── [cvId]/edit/
├── api/                     # Optional route handlers
├── components/
│   ├── ui/                  # shadcn
│   ├── cv/
│   └── github/
lib/
├── supabase/                # supabase client (server + client)
├── github/                  # fetch + parse logic
├── cv/                      # extraction, processing
├── types/
└── utils/

4. Core Features Implementation Plan
Phase 1: Setup & Authentication

Initialize Next.js 14 with App Router
Install Supabase packages:Bashnpm install @supabase/supabase-js @supabase/ssr @supabase/auth-helpers-nextjs
Configure Supabase client (server + browser)
Build Login / Register pages
Protected layout with middleware

Phase 2: CV Creation (Core Flow)

Dynamic repo URL inputs
GitHub README fetcher (raw.githubusercontent.com)
Smart extraction engine (regex + keyword lists + optional Minimax LLM)
Review & edit extracted skills/languages/frameworks
Save to Supabase (cvs + cv_repositories)

Phase 3: Dashboard & Management

List all user CVs
Edit / Delete functionality
Status indicators

Phase 4: Preview & Download

Live CV Preview component
ATS-compliant PDF generation (@react-pdf/renderer)
Plain text / Markdown fallback
JSON Resume export (bonus)


5. Key Technical Decisions

All data operations via Supabase (no separate backend)
Use Server Actions for mutations
React Hook Form + Zod for forms
Store extracted data as jsonb for flexibility
Cache READMEs in cv_repositories table
Graceful error handling for GitHub rate limits & network issues


6. Edge Cases Handled

Private / invalid repos
Missing README
GitHub rate limits
Large README files
Empty extraction results


7. Recommended Implementation Order

Install Supabase CLI + run supabase init
Create and push initial database schema
Set up Supabase Auth + protected routes
Build Dashboard + CV list
Implement GitHub fetch + extraction
CV creation & editing flow
Preview + PDF download
Polish, loading states, error handling


Next Immediate Actions:

Install Supabase CLI (see commands above)
Run supabase init and link your project
Create the migration file with the schema above
Run supabase db push

This plan is ready for spec-kit and gives you a clean local-to-production workflow using Supabase CLI for migrations.
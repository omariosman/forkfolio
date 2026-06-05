# Implementation Plan: GitHub CV Builder

**Branch**: `[001-github-cv-builder]` | **Date**: 2026-05-18 | **Spec**: [Link to spec.md](./spec.md)

**Input**: Feature specification from `specs/001-github-cv-builder/spec.md`

## Summary

Web application that enables users to create ATS-compliant CVs by providing GitHub repository URLs. Uses Supabase for authentication and PostgreSQL database with Row Level Security.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode) | Node.js 20 LTS

**Primary Dependencies**: 
- Next.js 14 (App Router + Server Actions)
- TailwindCSS + shadcn/ui
- @supabase/supabase-js, @supabase/ssr
- React Hook Form + Zod
- @react-pdf/renderer (for beautiful preview + download)
- Marked + custom regex for markdown parsing

**Storage**: Supabase PostgreSQL with Row Level Security (RLS)

**Testing**: Vitest, React Testing Library, Playwright

**Target Platform**: Web (responsive, modern browsers)

**Project Type**: Full-stack web application using Supabase

**Performance Goals**: API response <200ms p95, page load <3s initial, <1s subsequent

**Constraints**: Must work with public GitHub repos only, unauthenticated GitHub API (rate-limited)

**Scale/Scope**: Single user, small to medium dataset (10-100 CVs per user expected)

## Supabase Setup

**Prerequisites**:
1. Install Supabase CLI: `npm install -g supabase` or `brew install supabase/tap/supabase`
2. Initialize: `supabase init`
3. Link project: `supabase link --project-ref YOUR_PROJECT_REF`

**Migration Commands**:
- `supabase db push` - Push local migrations to linked project
- `supabase db reset` - Reset database and re-apply migrations
- `supabase migration new` - Create new migration file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Gates from Constitution

| Gate | Requirement | Status |
|------|-------------|--------|
| Code Quality | Linting/formatting configured | ✅ To be done in Phase 1 |
| Testing Standards | Tests for all features, 80% coverage | ✅ To be done in Phase 2 |
| UX Consistency | Consistent design patterns | ✅ To be done in Phase 2 |
| Security | Input validation, auth, RLS policies | ✅ To be done in Phase 1 |
| TypeScript | Strict type checking | ✅ Next.js default |

**Constitution Check Result**: All gates will be addressed in respective phases. No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-github-cv-builder/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api-contracts.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/                 # Next.js App Router pages
│   ├── (auth)/         # Auth routes (login, register)
│   ├── (dashboard)/   # Protected dashboard routes
│   │   ├── cv/
│   │   │   ├── new/
│   │   │   ├── [cvId]/
│   │   │   └── [cvId]/edit/
│   │   └── page.tsx
│   └── api/            # Optional API routes
├── components/
│   ├── ui/             # shadcn/ui base components
│   ├── cv/             # CV-specific components
│   └── github/         # GitHub integration components
├── lib/
│   ├── supabase/       # Supabase client (server + client)
│   ├── github.ts      # GitHub API client
│   ├── cv/
│   │   ├── parser.ts  # README skill parser
│   │   ├── extractor.ts # Extraction engine
│   │   └── generator.ts # ATS CV generator
│   ├── types/
│   └── utils/

supabase/
├── migrations/         # Database migrations
│   └── 001_initial_schema.sql
└── config.toml         # Supabase CLI config

tests/
├── unit/               # Unit tests
├── integration/        # Integration tests
└── e2e/                # E2E tests (Playwright)
```

**Structure Decision**: Next.js full-stack application with Supabase. Single project with clean separation. Supabase provides auth, database, and RLS out of the box.

## Database Schema (Supabase)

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

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can manage own CVs" on public.cvs for all using (auth.uid() = user_id);

create policy "Users can manage own CV repositories" on public.cv_repositories for all using (
  exists (select 1 from public.cvs where cvs.id = cv_repositories.cv_id and cvs.user_id = auth.uid())
);
```

## Phases

### Phase 1: Foundation (Setup + Supabase + Authentication)

**Goal**: Set up project infrastructure, Supabase connection, and user authentication

**Duration**: 5-7 days

**Scope**:
- Initialize Next.js project with TypeScript strict mode
- Install and configure Supabase client (@supabase/ssr)
- Configure TailwindCSS and shadcn/ui
- Configure project tooling (ESLint, Prettier, Vitest)
- Set up Supabase Auth (email/password)
- Create protected route middleware
- Create Login/Register pages
- Set up Supabase project and run initial migration
- Configure RLS policies

**Deliverables**:
- Working Next.js app with Supabase integration
- User registration and login via Supabase Auth
- Protected dashboard with RLS
- Database schema with migrations

**Independent Test**: Users can register, login, and access protected dashboard

---

### Phase 2: GitHub Integration & CV Creation

**Goal**: Enable users to add GitHub repositories and extract skills

**Duration**: 7-10 days

**Scope**:
- Implement GitHub API client to fetch repository README (raw.githubusercontent.com)
- Build README parser to extract languages, frameworks, tools, skills
- Create CV creation flow with repository URL input (dynamic add/remove)
- Implement skill extraction and display
- Allow users to edit/remove extracted skills before saving
- Create CV model and persistence to Supabase
- Build dashboard to list all user CVs

**Deliverables**:
- GitHub README fetching with rate limit handling
- Skill extraction from README content (regex + keyword lists)
- CV creation workflow with multiple repositories
- CV list dashboard view
- All Phase 2 unit and integration tests passing

**Independent Test**: User can add GitHub repos and see extracted skills

---

### Phase 3: CV Management & Preview

**Goal**: Enable full CRUD operations on CVs and preview functionality

**Duration**: 5-7 days

**Scope**:
- Implement CV editing (add/remove repositories, edit skills)
- Implement CV deletion with confirmation
- Build CV preview component showing formatted CV
- Add responsive design for CV preview

**Deliverables**:
- CV edit functionality
- CV delete with confirmation
- CV preview page
- All CRUD operations working

**Independent Test**: User can fully manage their CVs and preview them

---

### Phase 4: ATS-Compliant Download

**Goal**: Generate and download ATS-compatible CV files

**Duration**: 5-7 days

**Scope**:
- Implement ATS-compliant format generator (plain text resume)
- Add download functionality with proper file handling
- Implement JSON Resume format as alternative
- Add file validation to ensure ATS compatibility
- Create PDF generation with @react-pdf/renderer (beautiful preview)
- ATS PDF with strict formatting (standard fonts, no tables/images)

**Deliverables**:
- Downloadable CV in plain text format
- Downloadable CV in JSON Resume format
- Download button on CV preview
- File validation for ATS compliance

**Independent Test**: User can download CV and verify ATS compatibility

---

### Phase 5: Polish & Cross-Cutting Concerns

**Goal**: Performance optimization, observability, and final improvements

**Duration**: 3-5 days

**Scope**:
- Add structured logging throughout the app
- Implement error tracking
- Add loading states and error handling UI
- Performance optimization (caching, optimizations)
- Accessibility improvements (WCAG 2.1 AA)
- Code review and final testing

**Deliverables**:
- Logging and monitoring setup
- Performance meets targets (<3s initial load, <200ms API)
- Accessibility compliance
- All tests passing with 80%+ coverage
- Production-ready deployment

**Independent Test**: All success criteria from spec are met

## Key Technical Decisions

- All data operations via Supabase (no separate backend)
- Use Server Actions for mutations
- React Hook Form + Zod for forms
- Store extracted data as jsonb for flexibility
- Cache READMEs in cv_repositories table
- Graceful error handling for GitHub rate limits & network issues

## Component Breakdown

**Core Components**:
- `RepoInputList` - Dynamic repo URL inputs
- `SkillChipEditor` - Editable chips for skills/languages
- `CVPreview` - PDF viewer + React version
- `CVCard` - CV list item card
- `ExtractionResultPanel` - Skills extraction display

## Edge Cases & Resilience

- No README → graceful fallback + message
- Private repo → clear error ("Only public repositories supported in v1")
- GitHub rate limit → cached data + polite message + retry button
- Large READMEs → truncation + smart parsing
- Network errors → retry logic
- Invalid URL formats → real-time validation

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |

No complexity violations identified. All gates aligned with constitution requirements.
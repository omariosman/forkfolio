# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start Next.js dev server
npm run build        # Production build
npm run lint         # ESLint
npm run db:generate  # Regenerate Prisma client after schema changes
npm run db:push      # Push Prisma schema to database (SQLite dev.db)
```

**Supabase CLI** (used for production database migrations):
```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push          # Apply migrations to linked remote project
supabase migration new <name>   # Create a new migration file
```

## Architecture

ForkFolio is a **Next.js 14 App Router** app that generates CVs from GitHub repository READMEs. Users paste public GitHub repo URLs, the app fetches metadata and parses skill keywords, then renders a downloadable PDF CV.

### Auth & Database

Authentication is handled by **Supabase Auth** (`@supabase/ssr`). The middleware at `src/middleware.ts` → `src/middleware/auth.ts` intercepts all requests, refreshes the Supabase session, and redirects unauthenticated users to `/login` (excluding `/api/auth/*`).

The app has **two database layers** (a legacy artifact from initial scaffolding):
- **Supabase PostgreSQL** — the live database used by the app. Tables: `profiles`, `cvs`, `cv_repositories`. All data access goes through `src/lib/supabase/server.ts` (server-side) and `src/lib/supabase/client.ts` (browser).
- **Prisma + SQLite** (`dev.db`, `prisma/schema.prisma`) — a leftover from the Specify template that is **not used by the running app**. Do not add new features against this layer.

Supabase migrations live in `supabase/migrations/`. The `profiles` table uses `auth.users.id` as its PK; `cvs` and `cv_repositories` use RLS policies so users can only access their own data.

### Data flow

1. User submits GitHub repo URLs in the dashboard
2. `src/services/cv.service.ts` → `addRepository()` calls `src/lib/github.ts` to fetch repo metadata + README via the GitHub API (unauthenticated; set `GITHUB_TOKEN` env var to raise rate limits)
3. `src/lib/parser.ts` runs keyword-based extraction (`extractSkillsFromReadme`, `extractSkillsFromLanguage`, `mergeSkills`) against the README content and repo topics/language
4. Extracted skills are stored in `cv_repositories.extracted_skills` (array) and merged into `cvs.skills`
5. `src/lib/ats-formatter.ts` converts CV data to plain-text ATS format; `src/components/cv/CVPDFDocument.tsx` renders the `@react-pdf/renderer` PDF

### Route structure

```
src/app/
  (auth)/login|register       # Public auth pages
  dashboard/                  # Protected layout (sidebar)
    page.tsx                  # CV list
    cvs/create/               # New CV form
    cvs/[id]/                 # CV detail / preview
    cvs/[id]/edit/            # Edit CV & manage repos
  api/
    auth/login|logout|register  # Auth REST endpoints
    cvs/                        # CRUD for CVs (GET/POST)
    cvs/[id]/                   # Single CV (GET/PUT/DELETE)
    cvs/[id]/repositories/      # Add/remove repos
```

All API routes authenticate via `getUser()` from `src/lib/api.ts`, which calls `supabase.auth.getUser()`.

### Key files

| File | Purpose |
|---|---|
| `src/lib/github.ts` | GitHub API client — fetch repo, README (base64 decoded), URL parsing |
| `src/lib/parser.ts` | Keyword-based skill extraction from README text + repo metadata |
| `src/lib/ats-formatter.ts` | Format CV data as plain-text ATS output |
| `src/services/cv.service.ts` | All CV business logic — fetch, create, update, delete, add/remove repos |
| `src/types/index.ts` | Shared TypeScript types (`CV`, `CVRepository`, inputs, etc.) |
| `src/lib/supabase/server.ts` | Supabase server client (uses `cookies()` from Next.js) |

### Environment variables

Copy `.env.example` to `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # optional
GITHUB_TOKEN=                 # optional, increases GitHub API rate limit
```

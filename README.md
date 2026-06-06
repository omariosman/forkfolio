# ForkFolio

Turn your GitHub repositories into a professional CV — instantly.

ForkFolio fetches your public repos, extracts the technologies you've used from READMEs and repo metadata, and generates a clean, ATS-optimised PDF you can download and send.

---

## Features

- **GitHub-powered** — paste any public repo URL and the app pulls metadata, language, topics, and README content automatically
- **Smart skill extraction** — keyword parser identifies languages, frameworks, tools, and libraries from README text
- **ATS-friendly PDF** — downloads as a properly formatted A4 PDF (Times New Roman, no tables or images) that passes applicant tracking systems
- **Multi-repo CVs** — combine multiple projects into one CV; skills are merged and deduplicated
- **Editable** — add/remove skills and write a custom professional summary before downloading
- **Auth** — email/password authentication with per-user data isolation (Supabase RLS)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Auth & Database | Supabase (Auth + PostgreSQL + RLS) |
| Styling | Tailwind CSS + shadcn/ui |
| Forms | React Hook Form + Zod |
| PDF generation | @react-pdf/renderer |
| GitHub data | GitHub REST API |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- (Optional) A GitHub personal access token to raise API rate limits

### 1. Clone and install

```bash
git clone https://github.com/your-username/forkfolio.git
cd forkfolio
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here   # optional
GITHUB_TOKEN=your_github_pat_here                       # optional
```

Find your Supabase keys at **Project Settings → API**.

### 3. Set up the database

Install the [Supabase CLI](https://supabase.com/docs/guides/cli) then run:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

This applies the migrations in `supabase/migrations/` to your project, creating the `profiles`, `cvs`, and `cv_repositories` tables with RLS policies.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), register an account, and start building CVs.

---

## How It Works

1. **Create a CV** — give it a title and optional summary
2. **Add repositories** — paste any public GitHub repo URL (e.g. `https://github.com/vercel/next.js`)
3. **Skill extraction** — the app fetches the repo's README, primary language, and topics, then runs a keyword scan to identify technologies
4. **Edit** — remove irrelevant skills or add ones that weren't detected
5. **Download** — export as an ATS-optimised PDF

---

## Project Structure

```
src/
  app/
    (auth)/           # Login & register pages
    dashboard/        # Protected CV management UI
    api/              # REST route handlers
  components/
    cv/               # CV-specific components (PDF, skill manager, repo input)
    ui/               # shadcn base components
  lib/
    github.ts         # GitHub API client
    parser.ts         # README keyword extraction
    ats-formatter.ts  # Plain-text / PDF data formatter
    supabase/         # Server & browser Supabase clients
  services/
    cv.service.ts     # CV business logic (CRUD + repo management)
  types/
    index.ts          # Shared TypeScript types
supabase/
  migrations/         # SQL migration files
```

---

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run lint         # Run ESLint
```

---

## Built With Vibe Coding

This app was vibe coded using **[opencode](https://opencode.ai)** with **[spec-kit](https://github.com/speckit)** and a spec-driven development workflow — features were specced out first, then implemented with AI assistance.

**Models used:**
- [Minimax](https://www.minimaxi.com) — primary coding model
- [DeepSeek V4](https://www.deepseek.com) — reasoning and architecture decisions

---

## Limitations (v1)

- Public repositories only — private repos require GitHub OAuth (planned for v2)
- Skill extraction is keyword-based; niche or custom tech may not be detected
- GitHub unauthenticated API allows 60 requests/hour per IP — set `GITHUB_TOKEN` to increase this to 5,000/hour

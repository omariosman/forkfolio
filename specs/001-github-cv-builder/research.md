# Research: GitHub CV Builder

## Phase 0: Technical Decisions

### Decision: Tech Stack

**Chosen**: Next.js 14 (App Router) with TypeScript strict mode, Prisma ORM, TailwindCSS

**Rationale**: 
- Next.js provides full-stack capabilities with API routes
- TypeScript strict mode aligns with constitution requirement
- Prisma offers excellent developer experience and easy database migration
- TailwindCSS enables rapid UI development with consistent design
- Single codebase simplifies deployment and maintenance

**Alternatives considered**:
- React + Express separate: More complex deployment, separated concerns not needed for this scope
- Django/Rails: Less TypeScript-first ecosystem, different mental model

---

### Decision: Authentication

**Chosen**: Session-based auth with NextAuth.js

**Rationale**:
- NextAuth.js provides secure session management out of the box
- Supports multiple providers and custom credentials
- Well-maintained with active community
- Easy to extend for future OAuth providers (GitHub)

**Alternatives considered**:
- JWT tokens: More complexity in token management, no advantage for server-rendered app
- Custom session: Unnecessary reinvention, security risks

---

### Decision: Database

**Chosen**: SQLite (dev) / PostgreSQL (prod) via Prisma

**Rationale**:
- Prisma provides seamless migration between databases
- SQLite excellent for development, no setup required
- PostgreSQL production-ready with better concurrency
- Prisma eliminates most SQL differences

**Alternatives considered**:
- MongoDB: Less structured data, not needed for this use case
- MySQL: PostgreSQL generally preferred for new projects

---

### Decision: GitHub API Strategy

**Chosen**: Unauthenticated API for README fetching, with fallback to direct repo URL

**Rationale**:
- GitHub unauthenticated API allows 60 requests/hour - sufficient for MVP
- Can parse raw README from default branch if API unavailable
- Rate limiting handled gracefully with user messaging

**Alternatives considered**:
- Authenticated API: Requires user to provide token, adds friction
- GitHub GraphQL: More complex, not needed for this use case

---

### Decision: README Skill Extraction

**Chosen**: Regex-based parsing + keyword matching for technology detection

**Rationale**:
- README files typically include tech stacks in common patterns
- Can detect: language names, framework names, tool names
- Pattern matching is fast and doesn't require ML

**Alternatives considered**:
- ML-based extraction: Overkill, hard to maintain
- GitHub Language API: Only gives file-based percentages, not skills

---

### Decision: ATS Format

**Chosen**: Plain Text Resume format as primary, JSON Resume as secondary

**Rationale**:
- Plain text is universally compatible with ATS systems
- JSON Resume is a well-defined standard that many ATS systems parse
- Both formats are simple to generate and validate

**Alternatives considered**:
- PDF: ATS systems often struggle with PDF parsing
- Word (docx): Similar issues to PDF
- HTML: Not recommended for ATS

---

### Decision: Testing Strategy

**Chosen**: Jest (unit), React Testing Library (component), Playwright (E2E)

**Rationale**:
- Standard React/TypeScript testing stack
- Jest is built into Next.js
- Playwright recommended by Next.js for E2E
- Enables 80%+ code coverage goal from constitution

---

## Technical Details

### GitHub API Endpoints Used

- `GET /repos/{owner}/{repo}/readme` - Fetch README content
- `GET /repos/{owner}/{repo}` - Get repo metadata (optional)

### Skill Extraction Patterns

Detected patterns in README:
- "Built with X, Y, Z" sections
- Tech stacks in headers
- Badge lists with technology names
- Prerequisites/Requirements sections
- "Getting Started" sections mentioning tools

### ATS Compatibility Requirements

- Plain text format (.txt)
- No tables, complex formatting
- Standard sections: Summary, Experience, Skills, Education
- Clean ASCII characters preferred
- No images or graphics

## Conclusion

All technical decisions align with:
- Constitution requirements (TypeScript strict, testing standards, security)
- Feature requirements from spec.md
- Industry best practices for web applications

No unresolved research items - ready for Phase 1 design.
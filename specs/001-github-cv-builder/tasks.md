---

description: "Task list for GitHub CV Builder feature implementation"
---

# Tasks: GitHub CV Builder

**Input**: Design documents from `specs/001-github-cv-builder/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL - not explicitly requested in feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize Next.js project with TypeScript strict mode and configure tooling

- [ ] T001 Initialize Next.js 14 project with TypeScript strict mode in root directory
- [ ] T002 Configure TailwindCSS with custom theme in tailwind.config.ts
- [ ] T003 Set up ESLint and Prettier with strict TypeScript rules in .eslintrc.json
- [ ] T004 Configure Jest and React Testing Library in jest.config.ts and jest.setup.ts
- [ ] T005 Set up Playwright for E2E testing with test directory structure
- [ ] T006 Configure environment variables in .env.local and .env.example

---

## Phase 2: Foundational (Supabase & Core Infrastructure)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [X] T007 Install Supabase CLI and configure project (supabase init, link)
- [X] T008 Create initial migration in supabase/migrations/001_initial_schema.sql
- [X] T009 Run supabase db push to apply database schema
- [X] T010 [P] Install @supabase/supabase-js and @supabase/ssr packages
- [X] T011 Create Supabase client configuration in src/lib/supabase/client.ts
- [X] T012 Create Supabase server client in src/lib/supabase/server.ts
- [X] T013 Create auth middleware for protected routes in src/middleware/auth.ts
- [X] T014 Create TypeScript types in src/types/index.ts for Profile, CV, CVRepository
- [X] T015 Create base UI components (Button, Input, Card) in src/components/ui/
- [X] T016 Set up API utility functions in src/lib/api.ts for authenticated requests
- [X] T017 Configure global error handling and logging setup

---

## Phase 3: User Story 1 - Authentication (Priority: P1)

**Goal**: Users can register, login, and logout securely

**Independent Test**: Users can complete registration flow, login, and access protected dashboard

### Implementation for User Story 1

- [X] T015 [P] [US1] Create registration page UI in src/app/(auth)/register/page.tsx
- [X] T016 [P] [US1] Create login page UI in src/app/(auth)/login/page.tsx
- [X] T017 [US1] Implement register API route in src/app/api/auth/register/route.ts
- [X] T018 [US1] Implement login API route in src/app/api/auth/login/route.ts
- [X] T019 [US1] Implement logout API route in src/app/api/auth/logout/route.ts
- [X] T020 [US1] Create session utility functions in src/lib/session.ts
- [X] T021 [US1] Create dashboard layout in src/app/(dashboard)/layout.tsx
- [X] T022 [US1] Create dashboard home page in src/app/(dashboard)/page.tsx
- [X] T023 [US1] Add form validation for registration and login inputs
- [X] T024 [US1] Add error handling UI for auth failures
- [X] T025 [US1] Create auth redirect logic for protected routes

---

## Phase 4: User Story 2 - GitHub Integration & CV Creation (Priority: P1)

**Goal**: Users can create CVs by adding GitHub repositories with automatic skill extraction

**Independent Test**: User can add GitHub repos and see extracted skills displayed

### Implementation for User Story 2

- [X] T026 [P] [US2] Create GitHub API client in src/lib/github.ts to fetch README files
- [X] T027 [P] [US2] Create README skill parser in src/lib/parser.ts for extracting technologies
- [X] T028 [US2] Create CV service in src/services/cv.service.ts for CRUD operations
- [X] T029 [US2] Create CV API routes in src/app/api/cvs/route.ts (GET, POST)
- [X] T030 [US2] Create CV by ID API route in src/app/api/cvs/[id]/route.ts (GET, PUT, DELETE)
- [X] T031 [US2] Create repository API route in src/app/api/cvs/[id]/repositories/route.ts (POST)
- [X] T032 [US2] Create CV creation page UI in src/app/(dashboard)/cvs/create/page.tsx
- [X] T033 [US2] Create CV list component in src/components/cv/CVList.tsx
- [X] T034 [US2] Create repository input component in src/components/cv/RepositoryInput.tsx
- [X] T035 [US2] Create skill display/edit component in src/components/cv/SkillManager.tsx
- [X] T036 [US2] Implement skill extraction from README content
- [X] T037 [US2] Add GitHub URL validation and error handling
- [X] T038 [US2] Handle GitHub API rate limits gracefully
- [X] T039 [US2] Add loading states during repository fetch and skill extraction

---

## Phase 5: User Story 3 - Manage Multiple CVs (Priority: P2)

**Goal**: Users can view, edit, and delete multiple CVs

**Independent Test**: User can create multiple CVs, view list, edit one, and verify others unchanged

### Implementation for User Story 3

- [X] T040 [P] [US3] Update dashboard to show CV list in src/app/(dashboard)/page.tsx
- [X] T041 [P] [US3] Create CV edit page UI in src/app/dashboard/cvs/[id]/edit/page.tsx
- [X] T042 [US3] Create CV detail view page in src/app/dashboard/cvs/[id]/page.tsx
- [X] T043 [US3] Implement CV deletion with confirmation dialog in src/components/cv/DeleteCVButton.tsx
- [X] T044 [US3] Implement repository removal from CV (API DELETE route + service)
- [X] T045 [US3] Implement skill removal from CV in edit page
- [X] T046 [US3] Add CV title editing functionality in edit page
- [X] T047 [US3] Add success/error toast notifications in src/components/ui/toast.tsx
- [X] T048 [US3] Create empty state UI when user has no CVs in dashboard page

---

## Phase 6: User Story 4 - Download ATS-Compliant CV (Priority: P1)

**Goal**: Users can download CV in ATS-compatible formats (plain text, JSON Resume)

**Independent Test**: User can download CV and verify ATS compatibility

### Implementation for User Story 4

- [ ] T049 [P] [US4] Create ATS format generator in src/lib/ats-generator.ts for plain text
- [ ] T050 [P] [US4] Create JSON Resume format generator in src/lib/json-resume.ts
- [ ] T051 [US4] Create download API route in src/app/api/cvs/[id]/download/route.ts
- [ ] T052 [US4] Add download button component in src/components/cv/DownloadButton.tsx
- [ ] T053 [US4] Implement file download handling with proper Content-Disposition headers
- [ ] T054 [US4] Add format selection (txt/json) in download UI
- [ ] T055 [US4] Validate generated file for ATS compatibility
- [ ] T056 [US4] Add download success/failure handling

---

## Phase 7: User Story 5 - CV Preview (Priority: P3)

**Goal**: Users can preview formatted CV before downloading

**Independent Test**: User can view CV preview and verify content displays correctly

### Implementation for User Story 5

- [ ] T057 [P] [US5] Create CV preview component in src/components/cv/CVPreview.tsx
- [ ] T058 [US5] Create preview page in src/app/(dashboard)/cvs/[id]/preview/page.tsx
- [ ] T059 [US5] Style preview for readability and professional appearance
- [ ] T060 [US5] Add responsive design for preview on different screen sizes
- [ ] T061 [US5] Link preview to download functionality
- [ ] T062 [US5] Add print-friendly styles for CV preview

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Performance, observability, accessibility, and final improvements

- [ ] T063 [P] Add structured logging throughout the application
- [ ] T064 [P] Implement error tracking with appropriate error boundaries
- [ ] T065 Add loading skeletons for async data loading
- [ ] T066 Add global error pages (404, 500) with proper handling
- [ ] T067 Optimize API response times to meet <200ms p95 target
- [ ] T068 Optimize initial page load to meet <3s target
- [ ] T069 Add ARIA attributes for accessibility compliance
- [ ] T070 Add keyboard navigation support
- [ ] T071 Verify color contrast meets WCAG 2.1 AA standards
- [ ] T072 Run final E2E tests with Playwright
- [ ] T073 Verify all user stories work independently
- [ ] T074 Clean up unused dependencies and code

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase - Authentication is foundational
- **User Story 2 (Phase 4)**: Depends on Foundational phase - Can run in parallel with US1 after foundational
- **User Story 3 (Phase 5)**: Depends on User Story 2 completion - Needs CV creation first
- **User Story 4 (Phase 6)**: Depends on User Story 2 completion - Needs CV data first
- **User Story 5 (Phase 7)**: Depends on User Story 4 completion - Preview before download
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Can proceed in parallel with US1
- **User Story 3 (P2)**: Can start after User Story 2 - Needs CVs to manage
- **User Story 4 (P1)**: Can start after User Story 2 - Needs CV data to download
- **User Story 5 (P3)**: Can start after User Story 4 - Preview uses download format

### Within Each User Story

- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- User Stories 1 and 2 can run in parallel after Foundational
- All tasks for User Story 4 and 5 marked [P] can run in parallel
- All Polish tasks marked [P] can run in parallel

---

## Parallel Example: After Foundational

```bash
# User Story 1 and 2 can run in parallel:
Task: "Create registration page UI in src/app/(auth)/register/page.tsx"
Task: "Create GitHub API client in src/lib/github.ts"
Task: "Create README skill parser in src/lib/parser.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Authentication)
4. Complete Phase 4: User Story 2 (GitHub Integration & CV Creation)
5. **STOP and VALIDATE**: Test authentication + CV creation flow independently

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test auth independently → Deploy/Demo
3. Add User Story 2 → Test CV creation independently → Deploy/Demo (MVP!)
4. Add User Story 3 → Test CV management independently
5. Add User Story 4 → Test download functionality
6. Add User Story 5 → Test preview functionality
7. Polish → Final deployment

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Authentication)
   - Developer B: User Story 2 (GitHub Integration)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

## Summary

- **Total Tasks**: 77
- **Phase 1 (Setup)**: 6 tasks
- **Phase 2 (Foundational - Supabase)**: 11 tasks
- **Phase 3 (US1 - Auth)**: 11 tasks
- **Phase 4 (US2 - GitHub Integration)**: 14 tasks
- **Phase 5 (US3 - Manage CVs)**: 9 tasks
- **Phase 6 (US4 - Download)**: 8 tasks
- **Phase 7 (US5 - Preview)**: 6 tasks
- **Phase 8 (Polish)**: 12 tasks

**Independent Test Criteria by User Story**:
- US1: Register → Login → Access Dashboard
- US2: Add GitHub URL → See Extracted Skills → Save CV
- US3: View CV List → Edit CV → Delete CV (verify others unchanged)
- US4: Create CV → Download → Verify file content
- US5: Create CV → Preview → Verify all sections visible

**MVP Scope**: Phases 1-4 (Setup, Foundational, US1, US2) - Basic auth + CV creation
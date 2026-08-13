# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 â€” Profile Page
**Last completed:** 04 Database Schema
**Next:** 05 Profile Page Full UI

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [ ] 05 Profile Page — Full UI
- [ ] 06 Profile Save Logic
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

---

## Decisions Made During Build

PostHog is initialized through Next.js 16's root-level `instrumentation-client.ts`, which runs before hydration. The Wizard-provided `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` name is retained.

---

## Notes

Feature 03 includes client-side identification after login and reset after a successful logout. Server-side captures must use a fresh `createPostHogServer()` instance and shut it down after use.

Feature 04 created and applied the JobPilot schema migrations, including OAuth/profile repair, user owned access controls, private resume storage access, five saved resumes, LinkedIn connection and tailoring flags, and the thirty day anonymous data cleanup function.

The authenticated routes (`/profile`, `/dashboard`, `/find-jobs`) now load their user and profile through `loadAuthenticatedPageContext` in `lib/page-context.ts`. The helper wraps the InsForge calls in a try/catch and returns a result object, so a thrown SDK error becomes a `load_failed` state that renders the `PageLoadError` card instead of crashing the render. The redirect stays outside the try/catch so the signed-out path is not swallowed. `app/error.tsx`, `app/global-error.tsx`, and `app/profile/loading.tsx` add the missing route, root, and loading boundaries.

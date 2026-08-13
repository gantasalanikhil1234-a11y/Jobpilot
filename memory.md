# Memory — JobPilot database schema alignment

Last updated: 2026-08-13

## What was built

Feature 04 database foundation is live. The project contains the applied base schema migrations for profiles, resumes, agent runs, jobs, logs, RLS, resume storage, lifecycle triggers, and profile repair after OAuth. It also includes profile and OAuth callback unit tests.

An additive migration, `migrations/20260813163528_align-schema-checklist.sql`, was applied to add `profiles.linkedin_connected` and `jobs.is_tailored`, both required and defaulting to false. The corresponding `Profile` and `Job` TypeScript types and feature documentation were updated.

## Decisions made

Resume PDFs remain in the private `resumes` Storage bucket, while the `resumes` database table deliberately retains metadata, ownership, active-resume selection, and the five-resume constraint. Do not remove that database table.

Profile provisioning uses the OAuth callback plus protected-page repair path. Do not add a trigger on managed `auth.users`: InsForge migration guidance permits application objects in `public` but not changes to managed `auth` objects.

## Problems solved

The applied additive migration was verified live: `linkedin_connected` and `is_tailored` are non-null and each defaults to false.

## Current state

The focused profile and OAuth callback test files pass. A production build then exposed a TypeScript-only issue in `app/api/auth/callback/route.test.ts`: the mocked SDK factory treats `responseCookies.set` as optional. A first attempted narrowing did not resolve the nested optional method type.

The recovery workflow classified this as an isolated Failure Mode 1 issue. The proposed minimal test-only fix is to optional-call the method itself (`options?.responseCookies?.set?.(...)`) in the two success-path mocks, then rerun the callback test and `npm run build`. Do not continue this fix without fresh confirmation, because the recovery workflow requires it.

The full test suite also has one unrelated, existing test-isolation failure in `components/auth/LogoutButton.test.tsx` caused by two mounted renders.

## Next session starts with

If the developer confirms the recovery fix, update the two callback-test mock calls to `set?.(...)`, run the focused callback test, then run `npm run build`. After that, report that the screenshot’s two requested data fields are live while the requested managed-auth trigger remains intentionally unsupported.

## Open questions

Whether to fix the unrelated `LogoutButton` test cleanup separately. It is outside the database feature scope.

# 0001. JobPilot database schema

**Date**: 2026-08-12
**Status**: Accepted

## Summary

JobPilot will use one InsForge SQL migration to create its application data model, access rules, integrity checks, and private resume bucket. The schema gives each signed in user an isolated profile, up to five saved resumes, job discovery history, and agent logs. It keeps one resume active at a time and retains only anonymous operational records for thirty days after account deletion.

## Context

JobPilot already uses InsForge authentication and OAuth. Its next foundation feature needs a dependable place for profile data, resumes, discovery runs, jobs, and agent logs before any profile or agent feature writes user data.

The application handles personal and career information. This includes contact details, resumes, work history, job preferences, and agent output. It needs clear ownership rules, database enforced bounds, and a safe account deletion path.

> Premise note: The existing authentication flow has no profile provisioning step. This schema depends on a profile row for every authenticated user, so OAuth completion must provision one or protected pages must repair the missing row before the application reads or writes profile data.

## Requirements

**User stories**:

1. As a job seeker, I want my profile, resumes, jobs, and agent history stored privately so I can use JobPilot safely.
2. As a job seeker, I want to keep up to five resumes with one selected as active so later job features have a clear resume to use.
3. As an operator, I want the database to protect score ranges, source values, ownership, and deletion lifecycle rules so later features behave consistently.

**Acceptance criteria**:

1. **AC-1**: A versioned InsForge migration creates `profiles`, `resumes`, `agent_runs`, `jobs`, and `agent_logs` with the fields and relationships in this spec.
2. **AC-2**: Each signed in user can access and manage only their own records through row level security, while unauthenticated requests have no access.
3. **AC-3**: A user can store no more than five resumes, has one active resume whenever any remain, and `profiles.resume_pdf_url` always matches that active record.
4. **AC-4**: The database accepts match scores only from 0 through 100, job sources only as `search` or `url`, agent run status only as `running`, `completed`, or `failed`, and log levels only as `info`, `success`, `warning`, or `error`.
5. **AC-5**: Account deletion removes profile and resume data at once, anonymizes only aggregate job, run, and log records, and provides a protected cleanup function for records anonymized more than thirty days earlier.
6. **AC-6**: The `resumes` bucket is private and no application data is written before the schema is applied and verified.

## Options considered

### Option 1: One versioned migration with private storage

Create the full schema, indexes, row level security, triggers, grants, and cleanup function in one reviewed migration. Create the private storage bucket with the InsForge CLI.

**Pros**:

1. The complete foundation is repeatable and easy to review.
2. The database rules apply to every later write path.

**Cons**:

1. The migration is substantial and needs focused verification before production use.

### Option 2: Dashboard setup with application checks

Create tables manually and let the application enforce quotas, active resume selection, and valid values.

**Pros**:

1. It is quick for an initial prototype.

**Cons**:

1. The schema cannot be reproduced reliably.
2. Future routes can bypass important data rules.

### Option 3: Several small migrations now

Split tables, security, resume rules, and retention into separate migrations.

**Pros**:

1. Each change is smaller to inspect.

**Cons**:

1. The application can see a partial foundation if only some migrations are applied.

## Decision

**Chosen option**: Option 1: One versioned migration with private storage.

Create one InsForge migration for the application database and use the InsForge CLI to create the private `resumes` bucket. The migration uses constraints for single row validity, indexes for planned user views, and triggers only for cross row resume and retention rules. (basis: `AGENTS.md`, the existing InsForge backend and schema first build plan; [InsForge migration guidance](https://insforge.dev/blog/insforge-database-migrations))

**Implementation skills**: `insforge-cli` (`local`, `.agents/skills/insforge-cli/`)

## Rationale

JobPilot has relational ownership and reporting needs, so a single Postgres migration is the smallest dependable foundation. Constraints and indexes keep the common profile, job list, dashboard, and agent history queries correct without extra application infrastructure. (basis: `context/architecture.md`, the defined data model and user scoped queries; [PostgreSQL row security documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html))

The user chose to preserve five resumes and to retain anonymous operations data for thirty days. Those are cross row and lifecycle rules, so the database must own them. Application checks remain useful for friendly messages, but cannot be the final enforcement layer. (basis: the confirmed schema decisions; [PostgreSQL trigger documentation](https://www.postgresql.org/docs/current/sql-createtrigger.html))

## Feature design

**Data model sketch**:

| Entity | Fields and rules | Relationships |
|---|---|---|
| `profiles` | `id` UUID required and equal to the auth user id. All profile form values are nullable until completed. `linkedin_connected` is required with default false. `resume_pdf_url` nullable. `is_complete` required with default false. `completion_percentage` required with default 0. `missing_fields` required text array with default empty array. Required creation and update timestamps. | One profile for one `auth.users` record. |
| `resumes` | `id` UUID required. `user_id` UUID required. `storage_key`, `url`, `original_filename`, `content_type`, `byte_size`, and `source_type` required. `source_type` is `uploaded`, `generated`, or `tailored`. `is_active` required. Required timestamps. | One user has zero through five resumes. A partial unique index permits one active resume per user. |
| `agent_runs` | `id` UUID required. `user_id` nullable after anonymization. `status` required. Search title and location are nullable after anonymization. `jobs_found` required with default 0. Started time required. Completion time nullable. `anonymized_at` nullable. | One user has many runs. One run has many jobs and logs. |
| `jobs` | `id` UUID required. `user_id` and `run_id` nullable after anonymization or for a later URL import. `source` required. Job content and URLs are nullable after anonymization. `match_score` required. `is_tailored` is required with default false. Match data and company research are nullable. Nullable reserved fields are `tailored_resume_url`, `tailoring_metadata`, `cover_letter`, and `cover_letter_metadata`. `found_at` required. `anonymized_at` nullable. | One user has many jobs. A job can belong to one run. |
| `agent_logs` | `id` UUID required. `user_id`, `run_id`, and `job_id` nullable after anonymization. `message` nullable after anonymization. `level` required. `created_at` required. `anonymized_at` nullable. | A log can relate to one run and optionally one job. |

Profile form fields include personal information, professional information, work experience JSON, education JSON, job preferences, and links described in `context/architecture.md`. Completion is true only when all planned form fields have values. A profile trigger recomputes `is_complete`, `completion_percentage`, and `missing_fields` on each profile write so stored display values do not drift.

**State transitions**:

1. Agent run: `running` becomes `completed` or `failed`.
2. Resume: a new resume becomes active and clears the active state from the prior resume. Deleting the active resume promotes the newest remaining resume. Deleting the final resume clears the cached profile URL.
3. Account lifecycle: owned data becomes anonymized when the profile is removed. Anonymous operational rows become eligible for permanent cleanup after thirty days.

**API surface**:

| Endpoint or action | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| OAuth callback profile provision | GET route continuation | authenticated OAuth user id, email, metadata | profile id, provision status | authenticated OAuth session | setup write failure |
| Protected page profile repair | server read path | authenticated user id and email | existing or newly provisioned profile | authenticated | database unavailable |
| Resume upload or generation | future server route | selected file or profile data, authenticated user id | resume id, active URL, remaining capacity | authenticated | five resume limit, invalid file, storage failure |
| Account deletion cleanup | protected database function | current timestamp | count of purged anonymous rows | project admin scheduler | database execution failure |

**Value sourcing**:

| Action | Value produced or displayed | Source |
|---|---|---|
| OAuth profile provision | profile id and email | authenticated OAuth user id and email metadata |
| Protected page repair | profile row | `profiles.id`, or the authenticated user id and email when absent |
| Resume mutation | active resume URL and profile cache | `resumes.is_active`, `resumes.url`, and trigger maintained `profiles.resume_pdf_url` |
| Job list and dashboard reads | user scoped jobs, runs, scores, and research state | owned database rows filtered by `auth.uid()` |
| Retention cleanup | rows eligible for deletion | `anonymized_at` older than thirty days and database time |

**Key invariants**:

1. `profiles.id` and every nonanonymous `user_id` reference `auth.users(id)`.
2. All application tables use row level security and have indexes on ownership columns.
3. `resumes.user_id` never has more than five rows.
4. A user with resumes has exactly one active resume. The active record is the sole source of `profiles.resume_pdf_url`.
5. Match score, source, status, log level, and resume source type use database checks.
6. Job records are never deduplicated across discovery runs.
7. Anonymized rows retain only timestamps, source, scores, run status, job count, research presence, and level. They retain no owner reference, profile data, resume data, job text, company data, URLs, search terms, or log message.

**Security model**:

Authenticated users have full create, read, update, and delete access only to rows whose owner id equals `auth.uid()`. The `profiles` policy uses its `id` as the owner id. Anonymous requests receive no grants or policies. Each table has explicit select, insert, update, and delete policies with owner checks in both `USING` and `WITH CHECK`. Database triggers preserve immutable identity fields and server maintained resume and completion values.

The `resumes` storage bucket is private. Resume object access uses an owner path of `{user_id}/` and matching authenticated storage rules. The account deletion feature must delete private storage objects before or during the corresponding application deletion request because a Postgres foreign key cannot remove an object from storage by itself.

**Critical test scenarios**:

1. Happy path: a new OAuth user gains an incomplete profile, saves six candidate resumes, receives a clear error on the sixth, and the newest of the five remains active, verifies **AC-1**, **AC-3**, and **AC-6**.
2. Failure case: two concurrent resume inserts cannot create a sixth row or more than one active resume, verifies **AC-3**.
3. Auth and permission: one authenticated user cannot read, write, or delete another user's profile, resume, jobs, runs, or logs, verifies **AC-2**.
4. Integrity: invalid source, score, run status, or log level is rejected by the database, verifies **AC-4**.
5. Deletion lifecycle: deleting a profile removes resumes, clears private files through the deletion workflow, anonymizes operational rows, and the cleanup function purges rows after thirty days, verifies **AC-5**.

## Build plan

1. Read current InsForge database and storage documentation, inspect linked project metadata and migration history, and create one new `migrations/` file for this feature, satisfies **AC-1** and **AC-6**.
2. Implement `profiles`, including all documented profile fields, stored completion values, timestamps, and the active resume cache, satisfies **AC-1** and **AC-4**.
3. Implement `resumes`, `agent_runs`, `jobs`, and `agent_logs`, including foreign keys, timestamps, indexes, value checks, and reserved tailoring and cover letter fields, satisfies **AC-1** and **AC-4**.
4. Add row level security, grants, owner policies, and identity guards to every application table, satisfies **AC-2**.
5. Add resume quota, active selection, profile cache, and completion triggers, then create the private `resumes` bucket and its owner access rules, satisfies **AC-3** and **AC-6**.
6. Add the profile deletion anonymizer and protected thirty day cleanup function, then document the daily scheduler as the next backend operation, satisfies **AC-5**.
7. Update OAuth callback and protected page logic to provision or repair profiles, create `types/index.ts` for the new application shapes, update project progress records, and verify the migration against the critical scenarios, satisfies **AC-1**, **AC-2**, and **AC-6**.

## Consequences

**Positive**:

1. Later profile and agent features have one secure and indexed data foundation.
2. Resume selection, quotas, and data validity cannot be bypassed by a future route.

**Negative / tradeoffs**:

1. The migration contains several triggers that need careful database testing.
2. Full owner CRUD allows users to alter their own agent history, as explicitly chosen.
3. Private resume objects need application deletion code in addition to database deletion.

**Neutral**:

1. The first login can succeed even if profile provisioning fails, because a protected page will repair the missing row.
2. A future InsForge schedule must invoke the cleanup function once each day.

## Follow-up

1. Create the daily InsForge schedule that invokes the protected cleanup function before enabling account deletion.
2. Implement private storage object deletion in the account deletion workflow before exposing that control.
3. Document the existing OAuth session and profile repair design in a dedicated authentication decision.
4. Add the database design to `context/progress-tracker.md` and record no UI changes in `context/ui-registry.md` when implementation is verified.

## References

**Project sources**:

1. `AGENTS.md`, InsForge project rules and the required database foundation feature.
2. `context/architecture.md`, the defined tables, storage path, ownership model, and query patterns.
3. `context/build-plan.md`, feature 04 and the planned resume and job flows.
4. `insforge-cli` skill, migration, access control, and integrity guidance.

**Practices and standards**:

1. Row level security with explicit grants and owner checks.
2. Database constraints for local validity and triggers for cross row rules.

**Links**:

1. [InsForge database migrations](https://insforge.dev/blog/insforge-database-migrations)
2. [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
3. [PostgreSQL trigger functions](https://www.postgresql.org/docs/current/sql-createtrigger.html)

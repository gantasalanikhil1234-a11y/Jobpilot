# PostHog Self-driving Setup Report

**Project:** JobPilot  
**Date:** 2026-08-13  
**Inbox:** https://us.posthog.com/project/555199/inbox

## Summary

PostHog Self-driving has been configured for JobPilot. Session Replay, Error Tracking, and Support signal sources are now wired to the inbox, along with a five-scout troop tuned for this product's analytics funnel and web traffic. Two Replay Vision scanners are armed on the job details flow. Findings will start appearing in the [Self-driving inbox](https://us.posthog.com/project/555199/inbox) within ~30 minutes.

---

## AI Data Processing

**Status:** Approved (organization-level AI consent confirmed by the wizard before this run).

---

## GitHub

**Status:** Connected during this run.  
**Integration name:** gantasalanikhil1234-a11y  
**Integration ID:** 215529  

GitHub is required for Self-driving to research findings in code and open fix PRs.

---

## Products Enabled

The `products-enable` MCP tool was not available on this deploy. Products need to be manually verified or enabled in PostHog settings.

| Product | Status | Note |
|---|---|---|
| Session Replay | Enable manually | Settings → Session replay → "Record user sessions". Client init has no `disable_session_recording` override — server flip is enough. |
| Error Tracking | Enable manually | Settings → Error tracking → "Enable exception autocapture". Client init already has `capture_exceptions: true`. |
| Support (Conversations) | Enable manually | Enable from the PostHog product sidebar. Tickets only arrive once an inbound channel (email / inbox / Slack) is connected. |

**Init check:** `instrumentation-client.ts` — `capture_exceptions: true` is set; no `disable_session_recording` override. The server flip for both products will take effect once enabled.

---

## Signal Sources

All rows created fresh during this run (no prior configs existed).

| Source product | Source type | Action | ID |
|---|---|---|---|
| `signals_scout` | `cross_source_issue` | ON by default — no row needed | — |
| `health_checks` | `health_issue` | Enabled | 019ff88f-982d-75f3-b0dc-6068b13e7602 |
| `error_tracking` | `issue_created` | Enabled | 019ff88f-9ae9-775b-a99e-76a0c23f7dc9 |
| `error_tracking` | `issue_reopened` | Enabled | 019ff88f-a09f-709d-abaf-98d440a73765 |
| `error_tracking` | `issue_spiking` | Enabled | 019ff88f-a2fa-7539-9b25-9a57af3d2dee |
| `session_replay` | `session_analysis_cluster` | Enabled (sample rate 0.1) | 019ff88f-a625-7a53-8e2d-8b173b158c7d |
| `conversations` | `ticket` | Enabled | 019ff88f-a915-7278-a2c5-5a410a325c4f |
| `llm_analytics` | — | Skipped — internal only, not a user-facing responder | — |
| `logs` | — | Skipped — not a v1 responder | — |
| `replay_vision` | — | Skipped — scanners are self-authorizing via `emits_signals` flag (see Replay Vision section) | — |

---

## Connected Tools

No external tools were selected by the user.

| Tool | Status |
|---|---|
| All issue trackers / support desks / security scanners | Not used — user selected "None of these" |

---

## Scout Troop

**Run budget:** 100 runs/day (early access default, confirmed via `scout-metadata-get`).  
**Used today:** 0  
**Banner:** "Scouts are in early access. Each project gets up to 100 scout runs a day. Contact team-self-driving@posthog.com if you need more."

### Enabled (5 scouts)

| Scout | Why enabled |
|---|---|
| `signals-scout-general` | Always on — cross-product correlations and surfaces no specialist covers |
| `signals-scout-product-analytics` | Core product events (`job_search_started`, `job_found`, `profile_completed`, `company_researched`) form a trackable funnel |
| `signals-scout-web-analytics` | Web app with public homepage, traffic channels and landing-page health matter |
| `signals-scout-health-checks` | Fresh project — catches PostHog instrumentation issues early |
| `signals-scout-observability-gaps` | Only 4 tracked events — surfaces uncovered event volumes with no insight or alert |

### Disabled (22 scouts)

| Scout | Reason |
|---|---|
| `signals-scout-error-tracking` | Covered by native source (error_tracking / issue_created/reopened/spiking) |
| `signals-scout-session-replay` | Covered by native source (session_replay / session_analysis_cluster) |
| `signals-scout-surveys` | No surveys in use (count: 0) |
| `signals-scout-revenue-analytics` | Revenue is explicitly out of scope for this product |
| `signals-scout-ai-observability` | No `$ai_*` events instrumented — GPT-4o is used via InsForge edge functions not yet captured |
| `signals-scout-feature-flags` | No feature flags confirmed in use |
| `signals-scout-experiments` | No active A/B experiments |
| `signals-scout-logs` | PostHog logs product not in use |
| `signals-scout-csp-violations` | No CSP reporting configured |
| `signals-scout-customer-analytics` | No group/accounts analytics (single-user product) |
| `signals-scout-data-pipelines` | No CDP destinations or hog flows configured |
| `signals-scout-replay-vision` | No pre-existing scanner history to trend — enable once scanners accumulate observations |
| `signals-scout-anomaly-detection` | No dashboards yet to detect anomalies against |
| `signals-scout-inbox-validation` | Fresh setup — no resolved reports to validate yet |
| `signals-scout-apm` | No OpenTelemetry / distributed tracing |
| `signals-scout-conversations` | Support Conversations not actively used |
| `signals-scout-data-warehouse` | No data warehouse imports configured |
| `signals-scout-mcp-tool-calls` | No `$mcp_tool_call` telemetry |
| `signals-scout-insight-alerts` | No insight alerts configured |
| `signals-scout-tasks` | No task telemetry |
| `signals-scout-skills-store` | Not a priority for this setup |
| `signals-scout-web-vitals` | No `$web_vitals` events yet |

**Re-enable note:** Enable `signals-scout-ai-observability` in PostHog once `$ai_*` events are instrumented for GPT-4o calls. Enable `signals-scout-feature-flags` when feature flags are in active use.

---

## Custom Scouts

Two custom scouts were proposed based on a gap analysis of JobPilot's event surfaces. The user declined both; the built-in troop was kept as-is.

### Proposed and declined

| Scout | Surface | Discriminator | Why no built-in covers it |
|---|---|---|---|
| `signals-scout-match-score-health` | `matchScore` property on `job_found` events | Score distribution clustering near 0 or 100, or median shift > 15 pts over 14 days | No built-in scout watches custom event property distributions for calibration drift |
| `signals-scout-onboarding-completion` | `profile_completed` vs `job_search_started` ratio | Profile completions drop > 30% while searches hold within 15% | `signals-scout-product-analytics` only watches saved funnel insights; no saved funnel exists for onboarding |

### Surfaces considered and ruled out

| Surface | Filter that killed it |
|---|---|
| Adzuna API job search yield (`job_search_started` → `job_found` ratio) | Proposed as `signals-scout-job-search-yield`; declined by user |
| Company research success rate | No `research_started` event — only a success event (`company_researched`) — not watchable as a failure-rate metric |
| Job apply rate | No `job_applied` event instrumented (Apply Now opens external URL) |

**Noise escape hatch:** If any scout turns out noisy, set `emit: false` on its config in PostHog to switch it to dry-run mode — it will still run and log, but write nothing to the inbox.

---

## Replay Vision Scanners

Replay Vision scanners are LLMs that watch individual session recordings on a schedule and push what they find straight to the Self-driving inbox. They catch silent visual breakage (blank screens, broken layouts, dead buttons) that never throws a JS exception. Findings arrive at half weight and need corroboration before being promoted into a report.

No recordings existed at setup time. Both scanners are armed and start working the day recordings begin — no re-setup needed.

Spend note: the `creating-replay-vision-scanners` sizing skill was not available on this deploy, so credit spend was not formally estimated. Both scanners use conservative defaults (`sampling_rate ≤ 1.0` and scoped queries) — projected spend at zero current recordings is 0 credits/month.

| Scanner | Type | Query scope | Sampling rate | Status |
|---|---|---|---|---|
| **Broken experiences** | monitor | Sessions visiting URLs containing `/find-jobs/` (job details flow — where match score, company research, and Apply Now live) | 0.5 | Created (ID: 019ff898-15d5-7e33-95ce-4a826cb47b3f) |
| **User frustration** | monitor | Sessions containing a `$rageclick` event (any flow) | 1.0 | Created (ID: 019ff898-3375-7370-9713-8b5b2c1251b9) |

**Why `/find-jobs/` for Broken experiences:** The job details page (`/find-jobs/[id]`) is JobPilot's core value-delivery flow — it's where users see their match score, read the company research dossier, and click Apply Now. Breakage here means a user can't act on a job they were ready to apply to.

**Query disjointness:** Scanner 1 filters on URL; Scanner 2 filters on rage-click events. They can't match the same sessions on the same axis, keeping their corroboration independent.

---

## Follow-ups

- [ ] **Enable Session Replay** in PostHog: Settings → Session replay → "Record user sessions"
- [ ] **Enable Error Tracking** in PostHog: Settings → Error tracking → "Enable exception autocapture"
- [ ] **Enable Support (Conversations)** in PostHog: product sidebar → Support
- [ ] **Connect a Support channel** (email / inbox / Slack) in PostHog so the `conversations / ticket` source starts producing findings — without a channel, no tickets arrive
- [ ] **Instrument `$ai_*` events** for GPT-4o calls (job matching, company research, resume parsing) to unlock the `signals-scout-ai-observability` specialist and LLM-analytics signal source
- [ ] **Enable `signals-scout-ai-observability`** in PostHog once `$ai_*` events are flowing
- [ ] **Enable `signals-scout-feature-flags`** in PostHog if feature flags are added to the product
- [ ] **Enable `signals-scout-replay-vision`** in PostHog once the Replay Vision scanners have accumulated several weeks of observations

---

## What Happens Next

The scout coordinator picks up fresh configs within ~30 minutes and the first scout runs will fire. Each run draws from the project's daily budget (100 runs/day during early access). Findings cluster into reports in the [Self-driving inbox](https://us.posthog.com/project/555199/inbox); immediately-actionable ones can start coding tasks automatically. The Replay Vision scanners start processing recordings as soon as sessions begin arriving.

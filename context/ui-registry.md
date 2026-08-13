# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

| Component | File path | Exact pattern |
| --- | --- | --- |
| Navbar | `components/layout/Navbar.tsx` | `h-16 bg-surface border-b border-border`, centered `max-w-[1440px]`, `text-text-dark` nav links, `bg-overlay` primary link |
| Footer | `components/layout/Footer.tsx` | `min-h-28 bg-surface border-t border-border`, centered `max-w-[1280px]`, compact `text-text-secondary` links |
| Hero | `components/homepage/Hero.tsx` | `bg-linear-to-br from-surface via-accent-muted to-info-light`, centered display heading, `bg-overlay` and bordered surface CTAs |
| DashboardPreview | `components/homepage/DashboardPreview.tsx` | `bg-surface-tertiary` media section with `rounded-xl shadow-card` dashboard image and bordered divider |
| Features | `components/homepage/Features.tsx` | Two `lg:grid-cols-2` split panels, white copy panel, `bg-surface-secondary` media panel, `border-accent` active item |
| Testimonial | `components/homepage/Testimonial.tsx` | Centered success label in `text-accent`, compact attribution row, `text-text-dark` quote |
| BottomCta | `components/homepage/BottomCta.tsx` | Hero gradient repeated for the conversion section with paired CTAs and bordered divider |
| OAuthButtons | `components/auth/OAuthButtons.tsx` | Full width OAuth buttons use `rounded-md`, a Google `border border-border bg-surface` treatment, a GitHub `bg-overlay` treatment, token based text, `focus-visible:outline-accent`, and `disabled:opacity-70` pending state. |
| LogoutButton | `components/auth/LogoutButton.tsx` | Compact `bg-overlay` navbar action with the same focus and disabled treatments as other primary actions; failed sign-out appears as a right-aligned `text-error` alert. |
| LoginPage | `app/(auth)/login/page.tsx` | Centered `bg-background` authentication page with a `rounded-xl border border-border bg-surface p-6 shadow-card` card, `mt-8` content rhythm, token based type hierarchy, and human readable `role="alert"` callback errors. |
| PageLoadError | `components/layout/PageLoadError.tsx` | In-page fallback card (`rounded-xl border border-border bg-surface p-6 shadow-card`) shown when an authenticated page cannot load its data; token based type hierarchy and a `bg-accent` "Try again" button that calls `router.refresh()`. |
| ErrorBoundary | `app/error.tsx` / `app/global-error.tsx` | Route and root error boundaries; centered `max-w-md` card on `bg-background` with a `bg-accent` retry button that calls `reset()`. |

### LogoutButton

File: `components/auth/LogoutButton.tsx`
Last updated: 2026-08-12

| Property | Class |
| --- | --- |
| Background | `bg-overlay` |
| Border | none |
| Border radius | `rounded-md` |
| Text — primary | `text-accent-foreground text-xs font-medium` |
| Text — secondary | `text-error text-xs` |
| Spacing | `px-3 py-2`, `gap-1` |
| Hover state | `hover:bg-overlay-dark` |
| Shadow | none |
| Accent usage | `focus-visible:outline-accent` |

**Pattern notes:** This authenticated navbar action deliberately matches the compact primary action used by the guest navbar, with an accessible inline error below it when sign-out fails.

### PageLoadError

File: `components/layout/PageLoadError.tsx`
Last updated: 2026-08-13

| Property | Class |
| --- | --- |
| Card | `rounded-xl border border-border bg-surface p-6 shadow-card` |
| Label | `text-accent text-xs font-medium uppercase tracking-[0.14em]` |
| Heading | `text-text-primary text-2xl font-semibold` |
| Body | `text-text-secondary text-sm leading-6` |
| Retry button | `bg-accent text-accent-foreground rounded-md px-4 py-2 text-sm font-medium`, `hover:bg-accent-dark`, `focus-visible:outline-accent`, `disabled:opacity-70` |

**Pattern notes:** Client component. Reused by `/profile`, `/dashboard`, and `/find-jobs` when `loadAuthenticatedPageContext` reports `load_failed`, so a thrown InsForge error shows a recoverable card instead of blanking the route. The retry button reuses the primary action treatment.

## Feature updates

Feature 04 Database Schema added no visual component. The existing UI patterns remain unchanged; its LinkedIn connection and job tailoring flags are data-only additions.

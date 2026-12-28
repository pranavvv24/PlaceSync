# Student portal — Phase 2C workflows, Phase 2F Batch 2 presentation

Open **Open student portal demo** on `/status`, or go directly to `/student/dashboard` in development. `/student` redirects there. This workspace has no signed-in identity. All names, offers, events and statistics are fictional. Its clock is **14 February 2027 at 09:00 Asia/Kolkata**; deadlines are inclusive. Navigating between student pages retains changes; refreshing, exiting or confirming **Settings → Reset student demo** restores the sample records. Only theme preference persists.

## Phase 2F Batch 2 reading order

The dashboard begins with a preferred-role opportunity and a short next-steps list, followed by balanced placement counts, recruitment activity, career development and recent updates. Counts are derived from the existing provider; there is no readiness score or predicted hiring probability. Academic credentials in the greeting come from the represented student's officer-controlled revision (the seeded value is fixed until an officer changes it), while profile completion counts the existing eight required editable fields.

Batch 5 retains that order while placing all four KPIs on one row at wide widths (two per row at intermediate widths) and removing a redundant open-drive card. The recommended opportunity now states annual compensation, listed skills and deadline; profile, local resume, missing skills, interviews and pending offers link to working pages only when relevant. Upcoming activities include existing offer-response deadlines. The eligible-drives count includes applications already submitted when eligibility still holds; recommendation excludes submitted drives, so these two figures need not decrease together. See [shared dashboard architecture](dashboard-design.md) and matched Edge captures under `docs/screenshots/phase-2f/batch-5/`.

On a phone the drives list keeps search, sort, filter disclosure, reset and result count ahead of the long filter form. **More filters** reveals company, eligible department, eligibility, role, location, employment type, compensation and deadline; the query remains in the URL, so returning from a detail keeps the selection. The department filter means “included in the opening’s listed allowed departments,” not a second verified-academic check. A drive’s academic criterion table remains the source of its specific reasons; deadline, prior application and fictional offer policy are separately explained.

Application stages show named milestones rather than misleading completion percentages. Offer terms identify fixed/variable annual compensation, response deadline and joining date; confirmation still explains campus-policy impact before a local decision. Profile editing remains a draft with validation; verified academics are read-only. PDF bytes are kept in memory and object URLs are revoked; appearance is the only stored preference. Scenario tools compare unchanged current records with hypothetical inputs. Trends retain exact cohort tables and text alongside a theme-aware chart.

Batch 2 uses `WorkspacePage`, `Card`, `StatusBadge`, `ProgressBar`, `Choice`/`FormField`, the existing 12-column Bento and the same student shell; these are presentation layers around the established student reducer and pure eligibility, coverage and policy functions. The student detail breadcrumb now names its company and opening. At phone widths navigation remains a drawer, stacked task sections preserve DOM reading order, and genuinely wide data tables scroll inside a keyboard-focusable region with a visible hint. The student-only minimum table width lives in `src/styles/student.css`; it does not alter other roles' tables. See [Batch 2 screenshots](screenshots/phase-2f/batch-2/) and [progress](plans/phase-2f-progress.md) for actual verification and limitations.

## Follow a workflow

1. From the dashboard open the recommended Lumen Quay software drive. Read the actual/required values and confirm **Apply in demo**. The drive now links to a timeline; the dashboard's active count and the notification count increase.
2. Withdraw the application. Its history survives, but it no longer counts as active and cannot be resubmitted. Withdrawing the seeded platform application also cancels its scheduled technical interview.
3. Compare two offers. Before accepting one, inspect which open drives would still be accessible. A choice updates the sample offer and application history, never creates an employment commitment.
4. With an untouched seed, change hypothetical CGPA from **8.03 to 8.50**. Copper Finch's open data drive can clear its CGPA threshold; My profile still shows the officer-controlled 8.03. If an officer later revises it, the simulator's current baseline follows the latest record; raising hypothetical CGPA cannot correct a past-backlog restriction.
5. Add **Spring Boot** under Skills. The Software role coverage changes from two of three to three of three. This measures matches to listed requirements, not hiring probability.

## Route reference

All routes are relative to `/student/`. In development a missing record links back to its list; production uses the public 404 for the entire route branch.

| Routes | Responsibility |
|---|---|
| `dashboard` | Derived open/eligible drive counts, profile checklist, skill match, activity, recommendations, deadlines, interviews, offers and application distribution. |
| `drives`, `drives/:driveId` | Query/filter/order/page a drive list; inspect job terms, criteria and rounds; confirm one demo application per student/drive. |
| `applications`, `applications/:applicationId` | Search and filter applications; inspect a drive-specific timeline, events, linked appointments and withdrawal. |
| `interviews`, `offers` | Agenda/calendar with readable IST details; compare annual pay and joining dates; confirm local offer decisions. |
| `profile`, `skills`, `resume` | Editable profile draft and read-only academic revision; canonical skill catalog; local PDF selection, preview, replacement and removal. |
| `eligibility-simulator`, `skill-gap`, `policy-simulator` | Isolated academic scenario; drive/role skill comparison; before-and-after policy checks including current accepted offers. |
| `placement-trends` | Filter historical cohort and department, inspect synthetic sample compensation, placements, recruitment campaigns, companies and skills. |
| `notifications`, `settings` | Read/filter/follow events; set demo notification preferences, appearance and a local password draft. No mail, password change or session termination. |

## Code map: start here

Paths below are in `frontend/src/`.

1. **`App.jsx` → `features/student/StudentRoutes.jsx`**: React Router matches the development-only branch, mounts the provider and selects a nested page. `Outlet` changes the page without replacing the provider. A dynamic segment such as `:driveId` supplies a lookup key via `useParams`; it is not proof of ownership.
2. **`components/layout/StudentLayout.jsx` → `WorkspaceFrame.jsx`**: the layout supplies navigation groups, identity label, unread count and real destinations. The frame supplies desktop collapse, mobile drawer, route focus, theme control and the outlet. Phase 2A reuses that frame through its own `AppShell`.
3. **`features/student/data.js`**: provides the initial academic seed and stable company/drive IDs; the active academic record is now the matching `features/demo/seed.js` officer student entry. Drives reference a company, opening, criteria version, ordered rounds and skill IDs. An application references the drive/opening and academic revision; an interview references its application and round, and an offer references its recruitment outcome. Notice destinations link back into these records. Historical cohorts remain independent synthetic samples.
4. **`StudentProvider.jsx`, `context.js`, `state.js`**: Context gives pages access to the same state and dispatch function. A reducer receives the previous state and an action and returns a new state. For example, `studentReducer(state, { type: 'apply', id })` checks the current record, constructs one application/history entry and adds a notice if enabled. Repeating the action returns the existing state. The UI doesn't increment a separate dashboard counter.
5. **`rules.js` and `PolicyImpact.jsx`**: a pure function returns the same output for the same inputs without changing the records. The detail page and academic scenario use `academicChecks`; acceptance and policy exploration use `policyCheck`. This avoids conflicting explanations. `eligible` is academic fit; application submission also needs an open deadline, policy access and no prior application.
6. **`pages/student/Discovery.jsx`**: URL search parameters store list options, not sensitive records. Search and filter first, sort by numeric pay or actual date, then slice for pagination. Changing a filter resets the page; out-of-range pages are clamped.
7. **`pages/student/CareerPages.jsx`**: profile fields take their values from a local draft. Edits update the draft, Save validates and dispatches, Cancel discards. Only permitted fields are rendered as inputs. Resume bytes stay in a `File` in memory; temporary object URLs are revoked when replaced, removed or the preview unmounts. A rejected replacement keeps the previous file.
8. **`DecisionPages.jsx`, `RecruitmentPages.jsx`, `Trends.jsx`, `AccountPages.jsx`** in `pages/student/`: page-level inputs select the records to compare or display. Conditional rendering shows the relevant result, empty state, error or confirmation. Charts have text/table equivalents and use semantic tokens in both themes.

## Interpreting the calculations

- **Academics:** minimum CGPA and grade 10/12 percentages, permitted departments/years, maximum active/past backlogs and verification. Threshold equality passes. Missing required data does not pass. Use the verified revision for real demo actions; the simulator creates a separate copy with only CGPA/active backlog overrides. Compare *the same open drives and current campus policy* before and after.
- **Skill coverage:** normalize skill names/IDs by trimming and lowercasing, resolve catalog IDs, then deduplicate. `matched ÷ unique required × 100`, rounded for display. No requirements means “not available,” not 100%. Category coverage uses the same function. Learning priorities sort missing skills by frequency across open drives.
- **Policy:** comparisons are annual fixed plus variable INR; display LPA means lakhs per annum. The fictional campus rule requires strictly higher annual compensation than the highest accepted offer. Simulator presets also include a single-offer cap, an inclusive 1.5× upgrade threshold and a designated dream exception. Missing comparable amounts cannot satisfy compensation rules. Simulation uses a copied amount list; it doesn't dispatch an acceptance or alter existing applications.
- **Profile and trends:** completion counts the eight labelled required profile fields; optional achievements and verification do not inflate the percentage. Historical placement rates divide summed placed students by summed eligible students. Compensation means use the size of the package sample, not the number of students. Count distinct company IDs per filtered year.

## Future API boundary

This phase adds no schema, fake HTTP server, session or business endpoint. Later, a student feature service using `api/axiosClient.js` can load server DTOs and replace local command outcomes with validated responses. Spring must establish identity, enforce role **and** record ownership, recheck verified revisions, deadlines, placement policy and uniqueness, then commit related decisions atomically. PostgreSQL constraints should also enforce uniqueness. Resumes require validated uploads, private storage and authorized retrieval. A browser-side PDF header/size check is only UX validation.

## Practice and placement interview preparation

- Add a stage to a fictional drive. Follow its application and interview references; verify that a previously completed event still refers to the correct stage.
- Add a test exactly on the 1.5× threshold, then reduce annual compensation by one rupee. Describe why rounding formatted LPA before comparison would be wrong.
- Filter drives, open a detail and use Back. Compare URL-owned list state with a local simulator draft and provider-owned application state.

| Question | Answer |
|---|---|
| Why normalize entities? | Two pages can resolve the same company or drive by ID rather than keeping copies that drift after an edit. |
| Why derive a dashboard count? | The applications collection already determines it. A second writable count can diverge on withdrawal or reset. |
| Why keep simulators local? | A scenario should be disposable. Reusing a calculation is useful; reusing a mutation action would change the verified baseline. |
| Why filter before paginating? | Pagination is over the entire matching population. Filtering only the visible page can hide valid matches. |
| Why not authenticate with Context? | Context shares presentation state inside one browser. It cannot validate a caller or prevent direct API access. |
| How do you make a chart understandable without sight or colour? | Name the metric and units, include the exact values and denominator in a labelled table, and expose filters as ordinary keyboard-operable controls. |

Batch 8 handover: the working student demo still has 16 canonical routes and independent local PDF handling; the [route inventory](frontend-route-inventory.md) lists them and the [integration map](frontend-backend-integration-map.md) identifies future authoritative resources. The officer verification action currently changes a separate officer directory record, not this student's fixed academic revision. Do not claim academic cross-role synchronization until the [Phase 2D gap](frontend-technical-debt.md) is resolved and exercised.

**Phase 2G update (supersedes the preceding Batch 8 caveat):** the demo now derives Mira's read-only academic record from the matching officer directory ID. Officer revision, correction and verification update student profile, dashboard, drive criteria and eligibility simulator through the same pure `academicChecks`/`eligible` rules; a pending revision blocks new applications. Her hypothetical simulator inputs still cannot edit the record. Officer policy activation changes the *active* preset used for future application/offer checks; the simulator's selected preset remains hypothetical. Student-only announcement publication adds a text notice to the student inbox/header; read state follows the existing local command. Historical offers/applications remain unchanged. These are synthetic, development-only workflows, not server authorization or real campus policy. [Phase 2G evidence](screenshots/phase-2g/index.md).

*Exercise:* change Mira's backlog count as officer, inspect the Pending profile and drive restriction, verify the revision, then compare the current result with a hypothetical 0-backlog simulation. *Interview question:* Why derive a read-only student academic projection instead of copying mutable values between role contexts? **Answer:** one canonical record prevents updates and verification status from drifting.

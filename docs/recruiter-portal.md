# Recruiter portal guide — Phase 2E development demo

Open [localhost:5173/recruiter/dashboard](http://localhost:5173/recruiter/dashboard) while Vite is running. The portal is synthetic, development-only, and resets on refresh. It does not create a recruiter account or authorize any real company. Switch to officer and student workspaces through the account menu **within the same tab** to retain shared state.

Phase 2F Batch 4 refines **presentation only**, using the shared PlaceSync design system. The dashboard leads with company-scoped actions and an appointment/offer summary instead of six stacked counters. Navigation separates partnerships, drives, candidates, recruitment operations, offers/insights and account. Details have parent-directory breadcrumbs; the shared theme, drawer, notification badge and account menu remain unchanged.

Batch 5 uses the same action/activity row presentation as officer dashboards without sharing business selectors. The recruiter dashboard derives company/recruiter context from `useRecruiter`, shows only assigned applications/offers, filters upcoming scheduled interviews against the fixed clock, and separates drives still in officer review from ones returned with changes requested. Only nonzero tasks appear in the action centre; when none remain, a clear empty state replaces links with meaningless “0 pending” labels. Shortlisting immediately updates the scoped count and activity in the same tab. The recruitment-stage table remains a set of overlapping event counts, **not** a conversion funnel. See [dashboard metrics and captures](dashboard-design.md).

Candidate and drive directories now include labelled search/filter controls, counts and contained scroll tables; pagination appears for longer assigned lists. Pipeline rows show a drive's **named stage**, not its numeric index, and reasoned rejection is separate from atomic bulk selection. Draft creation explains that only job title and annual INR are editable; material drive edits remain read-only. Assessment setup and results follow assign → attendance → score → completion; interview details show the existing overlap result without changing its rules. Evaluation forms distinguish local drafts, final feedback and recruiter-only notes. Offers lead with issued/pending/accepted counts and a clear empty response state; only students respond.

The seven existing reports still use one scoped row projection for preview, print and formula-safe CSV. On phones, the report type, selected column count, record count, download and preview are visible before the secondary filters and column selection; expanding/collapsing that group does not reset selections. No new report dataset or hiring score was introduced. See [Batch 4 progress and matched Edge captures](plans/phase-2f-progress.md) in `docs/screenshots/phase-2f/batch-4/`.

### Data flow and responsibility

`RecruiterRoutes` chooses the role layout and screen. `RecruiterLayout` supplies groups, breadcrumb and company identity to `WorkspaceFrame`. `RecruiterPage` reads the company-scoped `useRecruiter` view for dashboard, lists, details and analytics; `Workflows` presents forms and calls the existing `useCommand` adapter. The adapter delegates to `demoCommand` for ownership, validation, audit events and shared student/officer projections. `RecruiterReports` uses the existing `buildRecruiterReport`/`serializeCsv` functions; toggling filter visibility changes layout only. `DataTable`, `FormField`, `Card`, `MetricCard` and `WorkspacePage` are shared components, not a separate recruiter design system. Everything remains in the same in-memory `DemoProvider`; no business HTTP calls or server persistence were added.

### UI boundaries and accessibility

The company fixture has no authoritative website, logo, size or industry profile; those fields are **not fabricated**. Candidate detail only shows information linked to authorized applications; unavailable academic evidence, resume content and officer-only notes are not substituted from other students. Drive status is officer-controlled after submission, and material editing/version history are not implemented. No drag-and-drop-only interaction was introduced. Named table captions, visible labels, feedback statuses, textual state badges, responsive overflow containment, native controls, shared modal focus management, reduced-motion styling and the existing theme contrast checks improve access but do not establish WCAG conformance. Historical recruitment trends, automated rankings, candidate comparisons and all backend authorization remain future work.

## Purpose and workflow

Recruiters request participation, prepare drive drafts, and wait for officer review. Officers approve participation, then approve and publish submitted drives. Students discover published opportunities and apply. Recruiters see only assigned company applications, make explicit shortlist/stage decisions, assign assessments, schedule interviews, record structured feedback, select candidates, and issue offers. Students alone accept or decline offers. Officer and recruiter metrics derive from the same current records; score thresholds never make hiring decisions.

## Route reference (19 patterns)

| Route under `/recruiter/` | Purpose |
| --- | --- |
| `dashboard` | Current company funnel and actions |
| `company` | Read-only synthetic company profile |
| `institutions` | Participation request and review status |
| `drives` | Assigned drives, state and application counts |
| `drives/create` | Draft and submission |
| `drives/:driveId` | Assigned proposal and review state |
| `drives/:driveId/edit` | Review proposal and submit eligible drafts (material editing not yet supported) |
| `applicants` | Assigned applicant search and current stage |
| `applicants/:applicationId` | Scoped candidate timeline |
| `shortlists` | Add/remove shortlist |
| `pipeline` (`recruitment` redirects here) | Advance, select, reasoned reject, atomic bulk advance |
| `assessments` | Schedule, assign, attend, score and complete |
| `interviews` | Schedule, reschedule, complete, cancel with interval checks |
| `evaluations` | Draft/final 1–5 rubric, feedback and private notes |
| `offers` | Issue/withdraw and read student response |
| `analytics` | Derived assigned-company counts |
| `reports` | Filtered preview, selected columns, CSV and print |
| `notifications` | Recipient-specific read state |
| `settings` | Read-only identity and activity history |

## Important files and walkthrough

`App.jsx` lazy-loads `DemoWorkspace.jsx` only in development. Its `DemoProvider.jsx` owns one reducer and the fixed `seed.js` fixture for all three roles; `RecruiterRoutes.jsx` and `RecruiterLayout.jsx` provide 19 route patterns, active sidebar, breadcrumb banner, drawer and role-switch menu through `WorkspaceFrame.jsx`. `RecruiterPage.jsx` owns dashboard, lists, details and analytics; `Workflows.jsx` owns local workflow forms; `RecruiterReports.jsx` owns report controls, preview and download. `components/ui/{DataTable,Dialog,Forms}.jsx` provide shared accessible primitives. The `recruitment` compatibility route redirects to the existing `pipeline` view.

`features/recruiter/commands.js` returns `{state,result}`; failed transitions preserve state. `useCommand.js` dispatches and displays feedback. `context.js` narrows the workspace to assigned drives and their applications. `reports.js` composes seven report datasets; `RecruiterReports.jsx` passes the same rows to preview and CSV. `pages/officer/ApprovalQueues.jsx` gates publication. Student rules in `features/student/rules.js` evaluate eligibility and offer policy without persisting simulations.

In `commands.js`, inspect `assigned` and `appFor` before the `application/*` cases. The transition checks reject non-active or unrelated records, duplicate offers, out-of-range scores and colliding interviews. Bulk advance preflights on a temporary state and returns the original state on any failure. Evaluation revisions are recruiter-only; published results go into the student's application history, without recruiter notes.

CSV strings beginning with formula markers (including after whitespace/control prefixes) are apostrophe-prefixed before preview **and** export; fields are quoted, embedded quotes doubled, and line endings are CRLF with UTF-8 BOM. This is a frontend export demonstration, not a guarantee against every spreadsheet engine; the future server must repeat validation and scoped extraction. Filters cover assigned drive, institution, authorized candidate department, inclusive IST event dates and status; column selection controls both preview and download. The date is application submission, assessment result, interview start, offer issuance (or seeded offer history), or drive opening for the institution report. Empty results disable download; reporting is synchronous in memory, so there is no artificial loading state.

The transition code treats candidate and interviewer appointments as half-open `[start,end)` intervals. For example, a scheduled 10:00–11:00 slot conflicts with 10:30–11:30 but not 11:00–12:00; cancelled appointments do not block slots. Structured 1–5 technical/communication/problem-solving scores require written feedback for final submission, while internal notes remain recruiter-only. Assessment result validation rejects missing and out-of-range scores; neither assessment threshold nor rubric triggers a hiring decision. `recruiterMetrics` and `officerMetrics` aggregate the current shared applications/offers, distinguishing offers issued, distinct recipients and accepted placements. Recipient-specific notifications and activity are derived from the same commands/student decisions. Analytics uses labeled metrics and a text table, not a forecast chart.

## Verification and future REST handoff

[Final browser evidence](phase-2e-verification.md) includes a 19-pattern route check (plus canonical pipeline alias), accept/decline journeys, five widths, light/dark/system themes, keyboard operation and the [31-image gallery](screenshots/phase-2e/). Focus is visible through shared CSS; `DataTable` provides caption, scroll region and an empty-row message. Dialogs trap/restore focus and honor Escape. Common CSS honors reduced motion. This is not a full WCAG audit.

Future `/api/v1` Spring MVC controllers should validate DTOs and obtain the actor from authenticated server context, not a browser-supplied `actor` field. Transactional services should enforce institution and drive assignment, participation/approval/offer transitions, concurrent policy limits and audited event publication. Repository queries must scope candidate records before responding; separate DTO projections should keep private evaluation notes out of student/officer responses. Use versioned reviewed drives and a canonical academic record. Generate CSV from the same scoped server query and selected-column schema, with safe quoting, formula defenses and export limits. None of these business endpoints exists yet.

## Exercises

1. Request participation, approve it as officer, create/publish a drive, then apply as student. Refresh and explain why all business state disappears.
2. Schedule overlapping and adjacent interviews. Identify which candidate/interviewer conflicts are rejected.
3. Compare an assessment score below its threshold with the candidate's recruitment status. Explain why human selection remains separate.
4. Select a single report column, download CSV, compare the preview, and test a drive title that starts with `=`.

## Placement interview questions

- **Why check both role and drive assignment?** A recruiter role alone does not establish ownership of a candidate or drive; every server query and mutation must verify company assignment.
- **How do half-open intervals handle adjacent interviews?** Conflict requires `newStart < oldEnd && oldStart < newEnd`; equal boundaries do not overlap.
- **How do preview and CSV stay identical and formula-safe?** Build one scoped filtered/column-selected row projection, escape formula-like strings before both views, then quote/double-quote each CSV field.
- **Why distinguish issued offers, unique recipients and accepted placements?** A person may receive several offers; only accepted offers count as placement, so the three totals answer different questions.
- **How should Spring enforce offer policy with concurrent decisions?** Use a transaction with scoped locks or optimistic versions, re-evaluate policy against authoritative accepted offers and record the decision atomically.

## Limits

No backend business endpoints, identity, secure authorization or production audit trail exist yet. The officer academic fixture is not fully normalized with student academics. Company profile and drive edit are read-only review routes; other Phase 2D officer screens remain incomplete. Phase 2E's approved frontend demonstration passed its final 92/92 UI run; this does not claim full WCAG conformance.

Batch 8 route reconciliation: canonical `/recruiter/shortlists` and `/recruiter/pipeline` are implemented. `/recruiter/recruitment` redirects to the pipeline and the requested `/recruiter/shortlisted` redirects to the same shortlist view; the final route test exercises both. See [actual inventory](frontend-route-inventory.md) and [final verification](phase-2f-verification.md).

**Phase 2G update:** officer-activated synthetic policy versions now feed the existing recruiter `offer/issue` validation (along with the student acceptance/application rules); a draft does not change recruiting outcomes. Officer announcements addressed to Recruiters or Both reach only an active recruiter with an approved institutional relationship; student-only notices do not reach this company inbox. Following a notice marks it read, while private evaluation notes remain recruiter-only. [Phase 2G screenshot evidence](screenshots/phase-2g/index.md). Material drive editing and backend assignment enforcement remain unfinished; an `actor` string in browser commands is not a security token. *Exercise:* publish a student-only then recruiter-only notice and compare the two inboxes in one tab. *Interview question:* Why snapshot and scope notification recipients on the server rather than trusting a browser role switch?

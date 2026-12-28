# Dashboard composition — Phase 2F Batch 5

The three development-only role dashboards share the `WorkspaceFrame`, `WorkspacePage`, `Card`, `MetricCard`, `BentoGrid`, semantic theme tokens and the same `DemoProvider`. Their calculations remain in their existing role pages or domain selectors, not in visual components. A dashboard rerenders after an in-session command; refresh resets business data. Only theme preference persists.

## Comparative audit before Batch 5 edits

The Batch 2 student dashboard already starts with an eligible preferred-role opportunity, supported next steps and named recruitment updates. It repeats the open-drive count in a secondary “Placement overview” card, while four KPI cards use three-column spans that leave an orphaned metric at desktop widths. The recommendation shows skills and deadline but not compensation.

The Batch 3 officer dashboard already starts with administrative queues, separates offers from unique placements and avoids invented historical data. Its interview link counts non-cancelled appointments, including completed ones, as “scheduled”; this is a dashboard presentation metric, not an interview scheduling rule.

The Batch 4 recruiter dashboard starts with scoped actions, appointments and offers; its metrics already use compact desktop spans. The officer-review link includes “Changes requested” drives even though that is a recruiter follow-up state rather than an officer review queue. Across roles, action rows are visually similar but implemented independently.

Batch 5 retains the established role ordering, fixes metric wording/count mismatches, removes duplicate student content and shares only the presentation of action/activity rows. No new charts or historical statistics are justified by the current officer/recruiter datasets.

## Metric definitions to preserve

| Role | Metric | Source and denominator |
|---|---|---|
| Student | Eligible drives | `accessibleDrives(state)` evaluates open, verified-academic and current policy access. The *recommended* subset also matches the student's preferred role and excludes existing application blocks. Neither measures hiring probability. |
| Student | Active applications / upcoming interviews / offers received | Student provider status counts; `upcoming(state)` uses the fixed clock, while offers include decided responses. |
| Officer | Registered / verified | Non-archived officer students; verification is a status on the officer directory record. |
| Officer | Placed / placement percentage | `officerMetrics(state).placed` is the number of **unique students with accepted offers**. Divide by non-archived officer registration records only when the cohort relationship is explicit; label it a synthetic current-record ratio, not a real institutional placement rate. Offers issued and distinct recipients are different totals. |
| Recruiter | Applicants / shortlisted / interviews / offers | `recruiterMetrics` sees only assigned company drives through `useRecruiter`; interviews are scheduled appointments. Accepted offers are student responses. A candidate can appear in more than one activity count, so these are not an automatically comparable linear funnel. |

The fixed clock (`student/data.js` `now`) is shared across roles. Time labels use the same IST formatter; **upcoming** excludes past, completed and cancelled interviews. Recruiter offers and appointments use the already scoped `useRecruiter().state.student`, never all companies' student records. `recruiterMetrics.interviews` remains the count of scheduled appointments irrespective of time for existing analytics; the dashboard filters upcoming appointments separately. The seeded student has two pending offers from another company, so the recruiter starts with **zero**, not two. Officer activity can be either a labelled verification event or a structured command audit entry; the shared renderer accepts both without adding disconnected fixtures.

## Component composition and layout

`WorkspaceFrame` manages the persistent responsive navigation, theme and demo context; `WorkspacePage` renders the role H1 and intro. The role page composes existing `BentoGrid`, `Card`, `MetricCard`, `ProgressBar`, `DataTable` and links. `components/shared/DashboardSections.jsx` holds just `DashboardActionList` and `DashboardActivityList`: the caller supplies scoped links and already formatted event timestamps. No selector, role permission, business state or network logic lives there. Officer and recruiter use the same 2:1 primary panel pair and compact 3-column-span KPIs; student leads with an 8:4 opportunity/readiness pair and four `span-3` KPI cards. `index.css` maps `span-3` to two columns at 640–1279px and four columns at ≥1280px (12-track grid); phones stack by DOM order. Section height follows content rather than a fake equal-card requirement. Status colour comes from shared semantic tokens; chart tokens, reduced motion and focus indicators were not overridden.

Student `accessibleDrives` derives eligible open/policy-permitted count, while the recommendation additionally excludes drives already applied to; therefore applying may increase active applications without reducing the eligible-drive count. The student opportunity shows listed annual compensation with `lpa`, required skills and deadline. The greeting states verified academic context; the separate career section retains profile completion, local resume guidance and preferred-role skill comparison, not a composite score. Officer action rows show pending verification, participation, drive review and future scheduled interviews; zero rows disappear. The institutional figure is a synthetic current-record ratio only. Recruiter rows show unresolved applications, assessments, draft evaluations, officer reviews, changes requested and pending offer responses when nonzero. Recruitment steps remain a labelled count table, **not** a sequential chart. Both roles retain text-first recent activity and empty states.

## Evidence and limitations

Actual Edge captures: `docs/screenshots/phase-2f/batch-5/before/` (30) and `after/` (30 matching + 3 changed-state images), with widths 375/390/768/1024/1440 and light/dark. The added browser spec asserts one H1, theme, no document overflow/page exceptions, same-tab dashboard updates and direct navigation. Earlier role/cross-role suites cover theme persistence, system theme, keyboard controls, offer accept/decline and production exclusion. This is not a screen-reader audit, a zoom/forced-colours matrix, a full WCAG determination, an authenticated analytics service or a historical performance forecast. There is no genuine asynchronous dashboard load, so no decorative skeleton was added.

## Try it yourself

1. Open `/student/dashboard`, apply to the recommended opening, then return without refreshing. Why does the active-application count rise while the eligible-drive count remains unchanged?
2. Verify one pending academic record as officer; return to the dashboard and compare the queue, verified KPI and recent event. Refresh and explain why the action disappears.
3. Shortlist the assigned application as recruiter; return to the dashboard. Why does the pending-action row disappear while the shortlisted count rises?

Interview questions: Why should a dashboard action renderer receive already-scoped data rather than import a role provider? Why is the officer’s accepted-student count distinct from offers issued? When is a count table more honest than a funnel or line chart? How does `grid-column: span 3` behave on a 12-track grid at 1024px versus 1440px?

Batch 8 audit note: the dashboards still read the same `DemoProvider` state, but the officer academic directory and the student's verified academic fixture are **not** normalized. Verification counts update inside the officer dashboard; do not infer that a changed officer record recomputes the student's eligibility. The [debt register](frontend-technical-debt.md) tracks this Phase 2D completion blocker.

# PlaceSync — Phase 2F frontend personalization and UI/UX refinement

Approved for Batch 1 implementation, 28 December 2026. Later batches require separate authorization; no whole-phase verification sign-off is implied.

## Product decision

Use the same Midnight Indigo, local Inter Variable, theme controls and collapsible shell across roles. Personalize **what people see first** using the role, existing records and current task. A student needs the next opportunity or deadline, an officer needs the next review and context for institutional figures, and a recruiter needs the next candidate or appointment. No new preferences store, ranking, readiness score, inferred placement probability, notifications or business actions.

Use Bento for summaries, lists for agendas and notifications, tables for comparison, a timeline for history, a bounded column for editing and a paired layout for scenarios. Indigo marks current location, focus and primary actions. Reserve status colours for meaning. Keep surfaces quiet, with borders for grouping and shadow for overlays. No decorative gradients, glass, animated counters or drag-only boards.

### Priorities

1. **P0 — trust and access:** label officer controls and tables, distinguish sample panels from current records, identify previews and non-working actions, preserve decision explanations and keyboard access. Record functional defects separately; never imply they were solved by styling.
2. **P1 — first useful screen:** fix full-width KPI stacks, move the next action above secondary metrics, reduce repeated headings, reveal mobile search results earlier, and put recruiter rejection reasons beside the correct action.
3. **P1 — compare and decide:** preserve row identity and important statuses at narrow widths, bring report counts forward, group forms by decision, expose empty states and clear feedback.
4. **P2 — finish:** theme surfaces, type rhythm, chart labels, focus/hover consistency, motion and screenshot comparisons. Accessibility checks start in the first package.

## Baseline and evidence

Read `AGENTS.md`, `README.md`, `docs/{architecture,design-system,student-portal,recruiter-portal,shared-domain,development-roadmap}.md`, Phase 2A/B/C/E verification records, and Phase 2D/E progress. Historical totals were 17, 33, 52 and 92 frontend tests for A/B/C/E respectively. These overlap. No dedicated officer guide, Phase 2D completion report or `phase-2d` screenshots were present. `docs/plans/phase-2d-progress.md` explicitly describes recovery work. Phase 2E verified selected officer interactions; it did not complete Phase 2D.

**Current read-only audit:** inspected route definitions, page components, shared primitives, styles and existing browser captures. With no running dev server, used installed Playwright/Edge with Vite `write:false`, React and Tailwind, enabling the existing DEV branch in memory. Playwright served the bundle from memory; unmatched network requests were aborted. No backend connectivity or success-state assertion is inferred. Measured 16 student, 21 officer, 19 recruiter and 14 public/auth/preview/status/fallback examples at 1440, 1024, 768, 390 and 375 CSS px, height 900 (350 initial renders). Requested OS light at larger sizes and dark at phone sizes. No positive document scroll-width delta was observed. This does not cover every state, zoom, actual devices or both themes at every width. Retest with normal Vite before editing. No fresh screenshot files were written. Officer evidence below is DOM/source evidence only.

**Screenshot key:** paths start at `docs/screenshots/`; A = `phase-2a/`, B = `phase-2b/`, C = `phase-2c/`, E = `phase-2e/`. The screenshots show seeded snapshots. Use identical fixture state and viewport for before/after comparisons. Measurements are approximate, relative to page top, and apply only to the inspected fixture.

| Route / component | Observed evidence | Change and expected result |
|---|---|---|
| `/student/dashboard` · `Dashboard` | C `dashboard-1440-light.png`: two metric rows before recommendations. At 390 the first section link is about y=1173. | Put recommendations, next appointment and readiness links first; fewer scrolls to act. |
| `/student/drives` · `DrivesPage`, `ListResults` | C `drives-390-dark.png`: filters fill the first screen; tightly wrapped terms and off-screen columns. The first section button in the probe is around y=1029. | Keep search, sort and count in reach; disclose additional filters and prioritize opportunity, deadline and eligibility. |
| `/student/eligibility-simulator` · `EligibilityPage`, `Criteria` | C `eligibility-simulator-390-dark.png`: verified values wrap, a raw `true` appears and the result column lies beyond the initial view. | Pair baseline and scenario values and put plain-language result beside criterion; retain every reason. |
| `/student/resume` · `ResumePage` | C `resume-1440-light.png`: a native picker stretches across the panel with a separate full-width checklist. | Bound the picker; place guidance beside it, then below it on phones. |
| `/student/placement-trends` · `Trends` | C `placement-trends-1440-light.png`: one series, separate legend and values table, followed by two wide text lists. | Keep the denominator and exact values; align the two secondary lists and remove redundant labeling where safe. |
| `/student/offers` · `Confirm` | C `offer-confirmation-mobile.png`: policy impact and a disclosure share a compact dialog. | Preserve this useful summary; test expanded details and reachable controls at zoom. |
| `/officer/dashboard` · `Dashboard`, `MetricCard` | DOM: first panel 1128px at 1440, first table y≈1629 at 390. Source passes `detail` where `MetricCard` reads `note`; some values are literal examples. | Restore explanations, separate sample performance from review links and current activity. |
| `/officer/verification`, `/officer/reports` · `Verification`, `Generic` | DOM/source: two selects per route use `label` props on raw `Select`. Report preview shows three fixture rows while the download is one fixed row. | Use `FormField` and explain actual sample scope. Escalate export parity to Phase 2D; prevent false assurance. |
| `/recruiter/dashboard`, `/recruiter/analytics` · `Dashboard`, `Analytics` | E `dashboard-1440-light.png`, `dashboard-1440-dark.png`, `dashboard-390-dark.png`, `route-analytics.png`: successive full-width cards. First panel 1128px on desktop; dashboard table y≈1302 on mobile. | Set explicit spans and group the funnel with the schedule. Reach work before scrolling past all counts. |
| `/recruiter/pipeline` · `Shortlists` | E `route-pipeline.png`: numeric stage, equal-weight row buttons and a rejection reason under bulk advance. | Show existing round name, keep reason and rejection in the same visual group, distinguish bulk selection. |
| `/recruiter/assessments`, `/recruiter/interviews` · `Assessments`, `Interviews` | E `route-assessments.png`, `route-interviews.png`: passing marks isolated on a new row; raw offset timestamp and interviewer ID in schedule form. | Pair thresholds, show an IST example and readable preview, preserve current input contract. |
| `/recruiter/offers`, `/recruiter/reports` · `Offers`, `RecruiterReports` | E `route-offers.png`: blank Responses panel. E `route-reports.png`: preview starts at bottom of 900px capture, heading says “1 records”. First report section button at 390 is around y=1341. | Add explicit zero state, count grammar and compact configuration with visible preview summary. |
| `/recruiter/company`, drawer · `Detail`, `WorkspaceFrame` | E `route-company.png`: three fields in a wide panel. E `mobile-navigation-390.png`, A `mobile-navigation.png`: long menu continues beyond viewport. | Compact definition list, explicit scope and readable scroll affordance; test last item and appearance access. |
| `/`, `/login` · `LandingPage`, `LoginForm` | B `landing-390-dark.png`, `login-390-dark.png`: long stacked marketing sections; compact icon theme switcher and a clear preview notice on login. | Preserve working header and disclosure; tighten repeated section spacing and keep auth forms narrow. |

## Guardrails and execution conventions

- All implementation paths below are relative to `frontend/src/` unless prefixed with `frontend/`, `docs/` or repository root. Brace lists mean individual files. Tests are in `frontend/tests/`; names ending `.spec.js` without a prefix refer there. Inspect every edit target first. New files are explicitly identified. Leave other files alone.
- Keep React/Vite, JS, Tailwind v4, React Router, Lucide, Recharts, Axios and the existing lockfile. No new library justified. No removal without an import/build audit. Reuse existing button, dialog, tabs, table, status, chart and theme patterns. Do not build a second shell, router, form framework or table engine.
- Protect `App.jsx` DEV boundaries, `features/demo/{DemoProvider.jsx,DemoWorkspace.jsx,seed.js}`, `features/student/{state.js,rules.js,data.js,StudentProvider.jsx}`, `features/recruiter/{commands.js,context.js,reports.js,useCommand.js}` and route definitions. Inspect to understand inputs; no business edits. Keep current demo IDs, reference clock, URL filters, resets, cross-role state, read-only academics, local PDF lifecycle, confidential data boundaries and export parity. Only the theme persists. No new storage, HTTP operations, backend/schema changes, deployment or pushes.
- Run one small, independently reviewable change at a time. Before each: record current Git changes and baseline, inspect relevant test names and selectors. After each: run lint, focused tests, compare captures, record outstanding defects. Keep working labels and actions stable. If intentional accessible wording changes, update the locator with an equivalent or stronger user-visible assertion. Never disable an assertion for layout convenience. Run Playwright jobs sequentially. Existing suites overwrite historical screenshots; preserve pre-existing work and use a dedicated Phase 2F output directory for new captures.
- **Verification rule:** a clean screenshot cannot validate a transaction. A green workflow test cannot establish visual quality. Check both. Use the existing synthetic records only. Capture desktop viewports with settled fonts and animations disabled; use separate scrolled captures for long screens. Avoid full-page resizing of fixed desktop sidebars. Use real motion during interaction testing.

## A. Global design tokens and typography

**Problem:** `theme.css` already defines a coherent palette, 4px base and 14/8px radii. `index.css` and `Display.jsx` mix fixed heading tokens, `!text-*` overrides, a 32px metric and 12px supporting text. Global heading wrapping can split meaningful values. Multiple header tiers compete.

**Inspect:** `docs/design-system.md`, `components/shared/{Brand,Recruitment}.jsx`, `pages/DesignShowcasePage.jsx`, `styles/public.css`. **Edit:** `styles/theme.css`, `index.css`, `components/ui/Display.jsx`; change `styles/public.css` only for confirmed drift. **Depends:** baseline in J0.

1. Map Inter styles to rem-based roles: page 26–30/1.25, section 20–22/1.3, panel 16/1.4, body 14–16/1.5, supporting labels 13–14, 12 only for short metadata; metric 28–32 tabular. Use existing 400/500/600/650 range. Allow user font settings. Avoid all-caps beyond short group labels.
2. Keep 4/8/12/16/20/24/32 spacing, 16px mobile gutters and 24–32px larger gutters. Use 16–20px compact panel padding, 24px standard; reserve extra whitespace for major groups. Retain 14px panels, 8px controls, subtle borders and overlay-only elevation. Adjust at shared source; avoid global changes to marketing display type.
3. Retain brand #4F46E5, hover #4338CA, pressed #3730A3, accent #818CF8. Use semantic ink, surface, status and chart pairs. Apply `overflow-wrap` to long identifiers/URLs, keep dates, units and currency coherent.

**Accept/test:** no local palette additions or dependency churn; one clear H1 per screen, no clipped text at 200% resize. `design.spec.js`, `public.spec.js`, `auth.spec.js`. **Shots:** showcase, landing, login, a portal heading/table at 390 and 1440, light/dark.

## B. Shared components and application shells

**Problem:** duplicated page headers in student UI, two officer pages and two recruiter pages plus custom reports markup. Breadcrumbs differ by role. `Card` renders an empty H2 for action-only cards. `DataTable` permits missing captions; `ErrorState` hardcodes opportunities. Repeated header, banner, eyebrow and intro consume scarce height.

**Inspect:** `components/layout/{AppShell,PublicLayout,AuthLayout}.jsx`, `features/preview/{FormExamples,TableExample}.jsx`, `components/shared/DraftField.jsx`, `features/auth/{PreviewForm,PasswordPair}.jsx`, `pages/{DesignShowcasePage,StudentPreviewPage,DevelopmentStatusPage}.jsx`, `pages/public/{LandingPage,InformationPages}.jsx`, `pages/auth/{AccessForms,LinkExamples}.jsx`. **Edit:** `components/layout/{WorkspaceFrame,SidebarNavItem,StudentLayout,OfficerLayout,RecruiterLayout}.jsx`, `components/ui/{Display,DataTable,Forms,Button,Status}.jsx`, `components/shared/ThemeSwitcher.jsx`, `index.css`. Add `components/shared/WorkspacePage.jsx` only as the shared header/content wrapper; migrate role callers in C–F. Update showcase examples in `pages/DesignShowcasePage.jsx`. **Depends:** A.

1. One location header, compact synthetic-data/clock line, existing `Breadcrumb` for nested paths, H1, short task explanation and optional action. Preserve the data-reset warning and date. Keep named main, skip link, role menu, unread count, current link, compact labels and scroll-to-top. Keep 248/76px sidebar and drawer below 1024px. Avoid truncated titles being the only route label. Make active item reachable in long lists.
2. Standardize `Card` header presence, `MetricCard` note, `StatusBadge` tones, icon button names, button groups and `FormField` help/errors. Show one primary action per task, outlines for secondary actions, destructive styling only for destructive decisions. Keep disabled rationale nearby. Avoid nesting panels merely to create spacing.
3. Require meaningful table caption per caller, scoped headers, local scrolling, visible keyboard focus, numeric alignment and a no-match message. Add optional per-column alignment only where reused. Expose no-data, zero matches, unavailable and genuine loading/error states distinctly. Keep spinner/skeleton for actual waiting; represent retry only when supported.
4. Retain public and auth shells: public narrative, contact/legal reading measure, 404 recovery, account draft notices, link example states, login visibility and status retry. Apply shared primitives without moving these routes into the portal shell. No new login or successful submission simulation.

**Accept/test:** each role has one correctly highlighted section, detail breadcrumbs return to the right list, no empty headings, account switching retains state, first/last nav item and theme controls reachable. `design.spec.js`, `auth.spec.js`, `public.spec.js`, `student.spec.js`, `recruiter-browser.spec.js`, J0 shell tests. **Shots:** expanded/collapsed, nested detail, drawer scrolled to bottom, account menu, empty/error/disabled components, public contact and status states.

## C. Student portal refinement

**Problem:** filters precede results on phones, comparison reasons can be outside the initial view, and task width is not tuned to file selection, editing or historical analysis. Preserve the existing functional mobile confirmation and exact chart data.

**Inspect:** `features/student/{StudentRoutes.jsx,StudentProvider.jsx,rules.js,state.js,data.js}`, `components/shared/Recruitment.jsx`. **Edit:** `features/student/{UI,PolicyImpact}.jsx`, `pages/student/{Discovery,RecruitmentPages,CareerPages,DecisionPages,Trends,AccountPages}.jsx`. Dashboard in F. **Depends:** A/B.

| Routes under `/student/` | Implementation slice and outcome |
|---|---|
| `drives`, `drives/:driveId` | Keep search, count, sort and clear available; collapse secondary filters on phones with a selected count. Preserve URL query, Back, debouncing, page resets and three-row paging. Lead rows with company/title, eligibility and IST close; wrap secondary data deliberately. Detail: terms and clear apply/block reason beside eligibility, then rounds and instructions. |
| `applications`, `applications/:applicationId` | Prioritize stage and next action. Separate ordered round progress from timestamped status history and linked interviews. Keep withdrawal and consequences in the existing confirmation. |
| `interviews`, `offers` | Keep agenda/calendar controls and equivalent readable appointment list. Align offer terms, deadline and response; distinguish comparison selection from irreversible demo decisions. Preserve policy impact, disclosure, cancel and focus restoration. |
| `profile`, `skills`, `resume` | Group editable draft fields with validation and explicit save; distinguish verified read-only academics. Pair owned skills with catalog/search. Use 8+4 picker/checklist, bounded native file control, local-only/5 MiB advice, error and replace/remove states. |
| `eligibility-simulator`, `skill-gap`, `policy-simulator` | Use verified/current vs hypothetical labels and compact summary adjacent to controls. Stack on mobile; place result near criterion and use “Verified” for the boolean display. Preserve full thresholds, before/after reasons, reset, categories, missing skills and no-forecast warning. |
| `placement-trends` | Keep cohort/department controls, chart, denominator and table close; secondary lists 6+6. Maintain readable axes, units, exact counts, empty observation and text alternative. |
| `notifications`, `settings` | Group read/category controls, event action and time; separate preferences, appearance, account draft and reset. Preserve notification links, unread updates and local-only language. |

**Accept/test:** default 390×844 drive list shows count and first opportunity without opening filters. All fields and reasons reachable at 320 CSS px. Apply/withdraw, offer decisions, resume, eligibility, skill and policy outputs match baseline. Run `student.spec.js`, `student-rules.spec.js`, `recruiter-cross-role.spec.js`; add filter-disclosure and Back tests. **Shots:** all 16 routes including F at 390/1440; expanded filters, no matches, file error, simulated difference, chart with text table and offer confirmation.

## D. Placement officer portal refinement

**Problem:** the highest trust risk. Source and Edge show mixed active workflows, fixed examples, placeholder routes and controls without handlers. Avoid making an unfinished operation look complete. The officer table helper omits captions; some detail columns are strings instead of `{key,label}`. The active analytics route uses `OfficerOperations`, not the older `Generic` branch.

**Inspect:** `features/officer/{OfficerRoutes.jsx,context.js}`, `features/demo/{seed.js,DemoProvider.jsx}`, `docs/plans/phase-2d-progress.md`. **Edit:** `pages/officer/{OfficerPage,OfficerOperations,ApprovalQueues}.jsx`, `components/layout/OfficerLayout.jsx`; add `frontend/tests/officer-presentation.spec.js`. **Depends:** A/B, J0 officer baseline. No command, import, policy or export implementation.

| Routes under `/officer/` | Safe work |
|---|---|
| `students`, `students/:id`, `verification` | One search toolbar and named table. Present registration, department, verification and actions clearly. Use valid column configs, visible `FormField` labels, contextual action names and wrapping filters. Preserve working approvals. Current detail is fixed to Mira irrespective of ID; explicitly identify example data and escalate record binding. Mark inert filters/notes as previews, preserve controls and avoid fake success. |
| `students/import`, `companies/:id`, `policies`, `settings` | These render a generic disconnected state. Use truthful task-specific unavailable copy and a working return link. Do not invent a wizard, policy engine or company detail service. |
| `companies`, `drives` | Make participation and drive approval queues easy to reach above long directories when pending. Keep search scoped to its directory. Group review reason with approve, request corrections, reject and publish; preserve officer gating. Keep outcome feedback visible when a reviewed row disappears. |
| `drives/create`, `drives/:id`, `drives/:id/edit` | Create currently repeats the drive list; details/edit show a fixed example. Preserve paths and list access, clarify preview scope, label criteria and terms, fix misencoded separators. Do not implement saving or revision logic. |
| `applications`, `recruitment`, `interviews` | Shared records: put latest stage and activity near application ID, distinguish student-view links, prioritize time/status/venue on schedules. Use readable event labels and retain identifiers. |
| `offers`, `analytics` | Keep shared `officerMetrics` semantics. Compact 3×4 summary above named response table; show units matching formatted LPA. Emphasize responses on offers, definitions and distinct recipients on analytics. |
| `reports`, `announcements`, `notifications` | Explicitly flag the fixed CSV sample and independent preview; keep download accessible and label unsupported filters. Announcement publish lacks a handler: preserve draft input, expose preview limitations. Keep real mark-read action and unread state visible. |

**Accept/test:** all 21 patterns accounted for, no unlabeled fields, false success messages or fictitious working actions. Check two distinct IDs to document any fixed-detail gap. Preserve officer review → publish and verify → notification behavior where already implemented. Run new officer presentation tests and `recruiter-cross-role.spec.js`. **Shots:** first-ever officer baseline and matched after captures for all patterns; pending/approved/empty queues, verification, reports warning and placeholder paths at 390/1440. **Boundary:** report parity, record binding, missing actions and normalization remain explicitly tracked Phase 2D defects; do not close them as UX wins.

## E. Recruiter portal refinement

**Problem:** equal-weight actions, numeric stage labels, remote rejection reason, ungrouped threshold fields, empty responses and excessive report setup height. Company and material drive editing are review-only. Avoid changing validations or decision rights.

**Inspect:** `features/recruiter/{RecruiterRoutes.jsx,commands.js,context.js,reports.js,useCommand.js}`, `docs/shared-domain.md`. **Edit:** `pages/recruiter/{RecruiterPage.jsx,Workflows.jsx,RecruiterReports.jsx,recruiter-print.css}`, `components/layout/RecruiterLayout.jsx`. **Depends:** A/B.

| Routes under `/recruiter/` | Implementation slice |
|---|---|
| `company`, `institutions` | Compact company summary with scope and read-only notice. Relationship list with text statuses and reasons, separate participation request form. |
| `drives`, `drives/create`, `drives/:driveId`, `drives/:driveId/edit` | Align approval/publication labels, applicant count and review link. Bound creation form, group annual INR and institution, clearly distinguish saving a draft from submitting. Identify review-only material fields and preserve valid submission. |
| `applicants`, `applicants/:applicationId`, `shortlists`, `pipeline` and existing `recruitment` redirect | Keep search, scope, timeline, unavailable recovery and links. Show scoped round names with stage fallback. Pair reason with rejection, keep bulk selection distinct, expose selected count and result. Preserve buttons and checkboxes for all transitions. No new aliases or drag interactions. |
| `assessments`, `interviews` | Pair drive/title and maximum/pass mark. Order assign → attendance → result → completion, group related controls and feedback. Keep existing date input with IST example, adjacent duration/interviewer and readable appointment summary; visually separate scheduling from change/cancel actions. |
| `evaluations`, `offers` | Lead with candidate context. Group three scores, feedback, private notes, draft/final controls and revision state. Separate compensation and response list; explain selection prerequisite, explicit empty state and withdrawal. No added exposure of private notes. |
| `analytics`, `reports` | Compact summary plus drive table; distinguish issued, distinct and accepted. Keep type, active filters and record count visible. Disclose columns/secondary filters on phones, show selection count, correct singular/plural. Preserve seven datasets, IST range, selected column order, print isolation and CSV parity. |
| `notifications`, `settings` | Differentiate unread events with text, time and contextual links. Show identity, local activity and action targets; preserve command identifiers in accessible details and existing tests. |

**Accept/test:** all 19 canonical patterns plus redirect and invalid IDs; rejection reason unambiguously linked; assessment and offer zero states understandable; count and report type in first phone viewport; no lost column/filter state or altered CSV bytes. Run `recruiter-{browser,batch1,domain,reports,cross-role}.spec.js` as individual spec arguments. **Shots:** all patterns at 1440, mobile pipeline, assessment with result, schedule conflict, evaluation draft, zero/pending/decided offers, configured and empty reports, print.

## F. Dashboard redesign

**Problem:** `.bento > *` defaults to span 12. Student dashboard explicitly sets spans; officer and recruiter metrics mostly omit them. Desktop stacks are therefore predictable, not a reason to rewrite Grid. On mobile, long runs of counts precede work.

**Inspect:** `components/ui/Display.jsx`, `features/student/rules.js`, `features/recruiter/{commands.js,context.js}`, `features/demo/seed.js`. **Edit:** `pages/student/Dashboard.jsx`, dashboard functions in `pages/{officer/OfficerPage,recruiter/RecruiterPage}.jsx`, `index.css` only for shared responsive rules. **Depends:** A/B; verify destinations against C–E.

| Role | Wide grid (12 tracks, row order) | Phone priority |
|---|---|---|
| Student | 8 recommended open opportunities and deadlines + 4 readiness checklist and preferred-role skill coverage; 6 application progress + 6 upcoming interviews and offers; 8 recent activity + 4 decision tools. Retain all existing counts in contextual headings/summary. | Next actionable opportunity, interview or offer deadline; readiness, progress, development and history. No composite readiness score. |
| Officer | 8 pending verification/approval links + 4 active drive context; 4+4+4 grouped institutional indicators; 6 department sample + 6 pipeline/activity. Replace unsupported `detail` with `note`. Separate fixed cohort figures and current shared records visually and in copy. | Pending review and active drives first; performance, pipeline and department breakdown next. Do not infer live placement from static percentages. |
| Recruiter | 8 current drive/application funnel + 4 schedule; 6 assessment/evaluation work + 6 offer outcomes; compact partnership summary and quick links. Use assigned records only. Show existing scheduled assessments and draft evaluations; avoid inferring overdue tasks from missing data. | Applicant review and next appointment, assessment/draft follow-up, offers and secondary metrics. |

**Accept/test:** default 390×844 shows at least one working task link before scrolling; 1440×900 shows primary work and supporting context side by side. At 1024 use actual available content width; fall back to 6+6 or stacked where necessary. DOM order matches keyboard/reading order. No metric lost, fabricated or redefined. Run student, officer presentation, recruiter browser and cross-role specs; check seeded and changed sessions, including both offer outcomes. **Shots:** three dashboards × five widths × two themes, plus representative changed states and collapsed desktop.

## G. Responsive and mobile refinement

**Problem:** no initial document overflow measured, yet narrow tables wrap aggressively and long forms push results away. A 1024px screen with expanded sidebar has less usable width than a 768px tablet with drawer.

**Inspect/edit:** `index.css`, `styles/public.css`, `components/layout/WorkspaceFrame.jsx`, `components/ui/{DataTable,Dialog,Forms,Tabs}.jsx`, `pages/student/{Discovery,Trends,RecruitmentPages}.jsx`, `pages/officer/{OfficerPage,ApprovalQueues}.jsx`, `pages/recruiter/{Workflows,RecruiterReports}.jsx` only for reproduced layout issues. **Depends:** B–F.

- 375/390: one task column, 16px gutters, wrapping actions, bounded dialog with internal scroll and reachable close/confirm. Keep record identity and next action visible. Provide a visible scroll hint for genuinely wide tables. No global overflow hiding.
- 768: drawer, paired compact fields/cards when content fits. Keep long labels and actions full width. 1024: expanded 248px sidebar and collapsed 76px tested separately; use available space for two-column decisions. 1440: full Bento, short forms bounded around 36–44rem and prose around 65–75 characters per line; tables use available width.
- Use `min-width:0`, `minmax(0,1fr)`, flexible button groups and contained scroll regions. Preserve native table relationships and chart text alternatives. Avoid duplicate keyboard targets from alternate mobile layouts.

**Accept/test:** new `frontend/tests/phase-2f-responsive.spec.js`; compare scrollWidth to clientWidth after fonts/layout settle, assert sidebar/content bounds and actual control reachability. Exercise long synthetic labels, keyboard-scrolled tables, expanded filters, tablet rotation, drawer resize, small-height dialogs and zoom. **Shots:** all five widths on one list, one form and one decision per role; chart, drawer and confirmation at both phone widths.

## H. Light, dark and system appearance

**Problem:** dark canvas, panel and input currently share black; boundaries rely heavily on borders. Existing contrast tests cover selected semantic pairs only. Avoid claiming unmeasured failures.

**Inspect:** `frontend/public/theme-init.js`, `context/ThemeContext.jsx`, `components/shared/ThemeSwitcher.jsx`, `frontend/tests/design.spec.js`. **Edit:** `styles/theme.css`, `index.css`, `styles/public.css`, `pages/student/Trends.jsx`, `components/shared/Recruitment.jsx`, `pages/recruiter/recruiter-print.css` only where needed. **Depends:** A; validate after F/G.

1. Compare current dark screenshots with a restrained near-black canvas and slightly raised neutral surface; retain Indigo and readable companion colours. Measure surface, input, table header, selected row, disabled hint, focus, badge and destructive variants. Keep the existing light palette unless a measured issue requires adjustment.
2. Keep charts token-based with legible axes, grid lines, series labels and exact text values. Do not add charts to simple count tables. Print reports with readable ink and no shell.
3. Preserve pre-paint theme, `placesync.theme`, explicit override and live System media changes. Verify reload and transitions across role menus.

**Accept/test:** normal text ≥4.5:1, large text ≥3:1, necessary control/state boundaries ≥3:1. Measure actual rendered pairs including hover, focus and status backgrounds; document exceptions. Run design, public, student, recruiter browser/report and officer tests. **Shots:** paired themes of dashboard, table, chart, empty state, dialog and form error; OS change while System selected; print sample.

## I. Accessibility and interaction refinement

**Problem:** missing captions and labels, action-only card headings, ambiguous repeated links, conditional feedback that may disappear, tooltip positioning and a fixed seven-second toast merit checks. Existing dialog cycling, menu arrows, focus styling and reduced-motion support are valuable baselines.

**Inspect/edit:** `components/ui/{Button,Forms,DropdownMenu,Dialog,Tooltip,Tabs,Display,DataTable,Status}.jsx`, `context/ToastContext.jsx`, `components/layout/{WorkspaceFrame,SidebarNavItem}.jsx`, `features/student/{UI,PolicyImpact}.jsx`, `pages/officer/ApprovalQueues.jsx`, `pages/recruiter/Workflows.jsx`, `index.css`. Change only confirmed issues. **Depends:** B; review C–H.

- One main landmark and H1, ordered headings, named tables and controls, associated help/errors and visible required state. Provide understandable link names for repeated actions. Use polite status for results, alert for blocking validation, and durable inline confirmation when a toast disappears. Do not auto-dismiss essential information.
- Check Tab and Shift+Tab, Enter/Space, menu and tab arrows, Escape, skip link, focus after route change, trigger restoration and fallback focus if a reviewed row disappears. Keep the existing 3px ring visible around clipped containers. Tooltips must be dismissible and reachable without hover. Ensure touch targets meet 24×24 CSS px or valid spacing exceptions; aim for 44px for frequent mobile actions.
- Check zoom 200%, reflow at 320 CSS px, text spacing, forced colours, `prefers-reduced-motion` and keyboard-only equivalents. Use 150–200ms colour/border changes only where meaningful. No motion-dependent information. Verify chart labels and summaries without colour or sight.

**Accept/test:** add `frontend/tests/phase-2f-accessibility.spec.js`; keyboard walk for discovery → application, approval → publication and pipeline → offer. Verify empty/error announcements and a manual NVDA/Edge pass where available. Record untested combinations and unresolved barriers; no blanket WCAG certification. **Shots:** focused field, menu, collapsed tooltip, validation, live feedback, zoomed dialog and table focus at narrow width.

## J. Visual regression and documentation

**Problem:** prior galleries have unequal route and theme coverage, no independent officer gallery and some desktop viewport-only captures. Current snapshots do not validate every mutation.

**J0 before A:** inspect `frontend/{package.json,playwright.config.js}`, `frontend/tests/{design,public,auth,student,student-rules,recruiter-browser,recruiter-cross-role,recruiter-batch1,recruiter-domain,recruiter-reports}.spec.js`, `docs/screenshots/phase-2{a,b,c,e}/`. Add `frontend/tests/phase-2f-visual.spec.js` and the officer presentation spec from D. Record route, seed, width, height, theme and interaction state. Use `docs/screenshots/phase-2f/{before,after}/<role>/<route>-<state>-<width>-<theme>.png`. Keep historical images intact. Capture before any CSS change. Existing dirty files must be preserved.

**J1 after A–I:** edit the new tests and relevant existing specs, `README.md`, `AGENTS.md`, `docs/{design-system,architecture,development-roadmap,student-portal,recruiter-portal,shared-domain}.md`. Create `docs/phase-2f-verification.md`, `docs/plans/phase-2f-progress.md` and a factual `docs/officer-portal.md` during implementation. Leave prior verification reports historical.

- Inspect every route at all five widths in both themes, including `/`, contact, privacy, terms, missing, all six account routes, `/status`, `/design-system`, `/preview/student`, portal details and recovery states. Capture every canonical portal page at 1440 light and 390 dark; add package-specific states and full dashboard matrix. Reuse matching shots. Test System separately. Record actual paths, not only planned counts.
- Compare matched images for first useful action, line breaks, alignment, chart axes, clipping, focus, table scroll and visual order. Review representative images manually. Do not blindly approve regenerated baselines. Log route, reproduction, impact, before/after, owner and unresolved issues.
- Run `npm --prefix frontend run lint`, `npm --prefix frontend run build`, then `npm --prefix frontend run test:ui` against the final source. For focused cases use `npm --prefix frontend run test:ui -- <spec filenames>`. Run `git diff --check`. Verify production exclusion and the real `/status` case. Follow README for Docker Engine readiness before PostgreSQL, separate authenticated SQL and HTTP liveness, project Java 21 `.\backend\maven.cmd verify`. No backend edits. Record actual results, skips, failures, fixes and reruns; earlier counts are historical only.
- Preserve the complete same-tab participation → publication → student application → recruitment → assessment/interview → evaluation → selection → offer flow. Check isolated accept/decline, notices, policy, scope, CSV, print and reset. Validate public/auth draft isolation. Optional usability check with consenting testers using synthetic data: find the next eligible deadline, locate a pending review, and identify the next scheduled interview. Record completion, scrolling and wrong turns; do not claim user research without participants.

**Exit:** no new document overflow or keyboard traps, no lost controls or calculations, scoped data and synthetic warnings intact, all required regression checks passed, comparisons reviewed, unresolved Phase 2D limitations separated from Phase 2F defects. Any failed gate remains open. Stop for review.

## Ordered handoff for implementation

1. **J0:** inventory dirty files, capture baselines and establish officer checks. No styling yet.
2. **A → B:** tokens, primitives, then shell and shared header. Validate showcase/public/auth before migration.
3. **D first pass:** fix labeling, captions, misleading preview language and approval feedback. Record business blockers separately.
4. **F:** implement student, officer and recruiter dashboard compositions one at a time. Verify on 390 and 1440 after each.
5. **C:** discovery and tracking → career/profile → decision support and trends → account. Check student rules and workflow after each group.
6. **D remainder:** directories and reviews → operations → sample-only paths. Verify the officer handoff.
7. **E:** company/drives → applicants/pipeline → assessment/interview/evaluation → offers/analytics/reports → notices/settings. Run cross-role and CSV regressions.
8. **G → H → I:** all-width pass, theme and print pass, keyboard/zoom/assistive technology pass. Fix defects at the narrowest shared source.
9. **J1:** run final checks, inspect comparisons, publish evidence and stop. Never start the next phase automatically.

For each step, give the implementer only its file list, matched baseline, constraints, relevant assertions and exit criteria. Require a short completion note: files touched, behavior preserved, actual commands/results, image paths, open issues and next step.

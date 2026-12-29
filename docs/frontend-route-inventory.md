# Phase 2F route inventory — actual router, 28 December 2026

Source of truth: `frontend/src/App.jsx` and `features/{student,officer,recruiter,preview}/*Routes.jsx`. The URL's ID is a lookup key, **not** an authorization credential. `frontend/tests/phase-2f-final.spec.js` renders every canonical row below with a valid fixture ID, checks one H1, no page exception and desktop document overflow, then writes the final screenshot index. Existing `public`, `auth`, `student`, `phase-2f-officer`, `phase-2f-recruiter`, `recruiter-browser`, `recruiter-cross-role`, `phase-2f-responsive` and `phase-2f-accessibility` specs cover broader behavior; a rendered page alone does not prove its workflow works.

Legend: **P** public in production, **D** development-only. `Public` = `PublicLayout`; `Auth` = `AuthLayout`; `Student`/`Officer`/`Recruiter` = their role layouts inside DEV-only `DemoWorkspace`. `Local` = draft in memory; `Seed` = `student/data.js`; `Demo` = one `DemoProvider` seed/reducer with role projections; `Health` = Axios `/api/v1/health`; `Concept` = independent Phase 2A preview fixture. In Test column, **F** means the final screenshot/render spec; **R** means an existing role/public/auth suite also covers the path. Template variants sharing a component are intentionally listed separately.

| Path | Page name / component | Role / layout | Parameter | Data | Availability | Functional status | Test |
|---|---|---|---|---|---|---|---|
| `/` | Landing / `LandingPage` | Public / Public | — | Static synthetic example | P | Informational, truthful planned-capability copy | F,R |
| `/contact` | Contact / `ContactPage` | Public / Public | — | Local draft | P | Validates draft, no delivery | F,R |
| `/privacy` | Provisional privacy / `LegalPage` | Public / Public | — | Static draft | P | Informational, not approved legal policy | F,R |
| `/terms` | Provisional terms / `LegalPage` | Public / Public | — | Static draft | P | Informational, not approved legal policy | F,R |
| `/status` | System status / `DevelopmentStatusPage` | Public / standalone | — | Health | P | Live health and retry, not SQL verification | F,R |
| `/login` | Sign in / `LoginForm` | Public / Auth | — | Local | P | Frontend-only draft, no identity | F,R |
| `/register` | Onboarding / `RegisterForm` | Public / Auth | — | Local | P | Intent only; no privilege assignment | F,R |
| `/forgot-password` | Recovery / `ForgotForm` | Public / Auth | — | Local | P | Draft, no email | F,R |
| `/reset-password` | Reset example / `LinkExamples` | Public / Auth | — | Local | P | Example link/form, no token | F,R |
| `/verify-email` | Verification example / `LinkExamples` | Public / Auth | — | Local | P | No external delivery | F,R |
| `/accept-invitation` | Invitation example / `LinkExamples` | Public / Auth | — | Local | P | Example only, no account | F,R |
| `/student/dashboard` | Student dashboard / `Dashboard` | Student / Student | — | Demo + Seed | D | Derived tasks and summaries | F,R |
| `/student/drives` | Opportunities / `DrivesPage` | Student / Student | — | Demo + Seed; URL filters | D | Search, sort, explain access | F,R |
| `/student/drives/:driveId` | Drive detail / `DrivePage` | Student / Student | `driveId` (e.g. `quay-software`) | Demo + Seed | D | Criteria and demo apply; missing-ID recovery | F,R |
| `/student/applications` | Applications / `ApplicationsPage` | Student / Student | — | Demo | D | Filter and history | F,R |
| `/student/applications/:applicationId` | Application detail / `ApplicationPage` | Student / Student | `applicationId` (e.g. `app-quay-platform`) | Demo | D | Timeline/withdraw; missing-ID recovery | F,R |
| `/student/interviews` | Interviews / `InterviewsPage` | Student / Student | — | Demo | D | Agenda, no scheduling authority | F,R |
| `/student/offers` | Offers / `OffersPage` | Student / Student | — | Demo | D | Compare, accept/decline with confirmation | F,R |
| `/student/profile` | Profile / `ProfilePage` | Student / Student | — | Demo + Seed academic | D | Editable draft, academics read-only | F,R |
| `/student/skills` | Skills / `SkillsPage` | Student / Student | — | Demo + Seed catalog | D | Self-reported skill updates | F,R |
| `/student/resume` | Local resume / `ResumePage` | Student / Student | — | In-memory PDF | D | Local select/preview/remove; no upload | F,R |
| `/student/eligibility-simulator` | Academic scenario / `EligibilityPage` | Student / Student | — | Demo + pure rules | D | Hypothetical only | F,R |
| `/student/skill-gap` | Skill comparison / `SkillGapPage` | Student / Student | — | Demo + pure rules | D | Coverage, not hiring probability | F,R |
| `/student/policy-simulator` | Policy scenario / `PolicyPage` | Student / Student | — | Demo + pure rules | D | Hypothetical only | F,R |
| `/student/placement-trends` | Trends / `Trends` | Student / Student | — | Independent synthetic cohorts | D | Exact table and chart | F,R |
| `/student/notifications` | Student notices / `NotificationsPage` | Student / Student | — | Demo | D | Local read states and links | F,R |
| `/student/settings` | Student settings / `SettingsPage` | Student / Student | — | Demo + theme | D | Preferences/reset; no password service | F,R |
| `/officer/dashboard` | Officer dashboard / `Dashboard` | Officer / Officer | — | Demo | D | Current queues/metrics | F,R |
| `/officer/students` | Student directory / `Students` | Officer / Officer | — | Demo officer slice | D | Search/filter/verify | F,R |
| `/officer/students/:id` | Student detail / `StudentDetail` | Officer / Officer | `id` (e.g. `lantern-demo-student`) | Demo officer slice | D | Bound ID, read-only; no evidence/correction | F,R |
| `/officer/verification` | Verification queue / `Verification` | Officer / Officer | — | Demo officer slice | D | Verify only; no evidence comparison | F,R |
| `/officer/students/import` | `StudentImport` | Officer / Officer | — | Local CSV / officer directory | D | Phase 2G parse/map/validate/preview/import; no Excel/server upload | F,R,2G |
| `/officer/companies` | Company directory / `Companies` | Officer / Officer | — | Demo | D | Directory + participation review | F,R |
| `/officer/companies/:id` | Company detail / `CompanyDetail` | Officer / Officer | `id` (e.g. `company-1`) | Demo officer slice | D | Bound read-only record | F,R |
| `/officer/drives` | Drive reviews / `Drives` | Officer / Officer | — | Demo | D | Review/publish; published directory | F,R |
| `/officer/drives/create` | `OfficerDriveForm` | Officer / Officer | — | Shared drives | D | Phase 2G synthetic staff create/publish; focused passed, full pending | F,R,2G |
| `/officer/drives/:id` | Drive detail / `DriveDetail` | Officer / Officer | `id` (e.g. `quay-software`) | Demo | D | Bound read-only terms | F,R |
| `/officer/drives/:id/edit` | `OfficerDriveForm` | Officer / Officer | `id` (e.g. `quay-software`) | Shared drives | D | Phase 2G material edit/versioning retains old criteria snapshots; focused passed, full pending | F,R,2G |
| `/officer/applications` | Applications / `OfficerOperations` | Officer / Officer | — | Demo | D | Read-only institutional view | F,R |
| `/officer/recruitment` | Recruitment / `OfficerOperations` | Officer / Officer | — | Shared applications | D | Phase 2G staff stage command with reason; focused passed, full pending | F,R,2G |
| `/officer/interviews` | Interviews / `OfficerOperations` | Officer / Officer | — | Shared appointments | D | Phase 2G staff schedule with overlap check; focused passed, full pending | F,R,2G |
| `/officer/offers` | Offer records / `OfficerOperations` | Officer / Officer | — | Demo | D | Read-only, student controls responses | F,R |
| `/officer/policies` | `Policies` | Officer / Officer | — | Shared policy versions | D | Phase 2G draft/edit/preview/activate synthetic presets | F,R,2G |
| `/officer/analytics` | Analytics / `Analytics` | Officer / Officer | — | Demo | D | Derived current counts, no history | F,R |
| `/officer/reports` | `Reports` | Officer / Officer | — | Shared current records + fixed labelled sample | D | Phase 2G filtered CSV/table parity; no authoritative history; focused passed, full pending | F,R,2G |
| `/officer/announcements` | `Announcements` | Officer / Officer | — | Shared announcement/notice state | D | Phase 2G scoped local draft/publication | F,R,2G |
| `/officer/notifications` | Officer notices / `Notifications` | Officer / Officer | — | Demo | D | Read-all/unread filter; limited navigation | F,R |
| `/officer/settings` | Officer settings / `Unavailable` | Officer / Officer | — | Theme only | D | **Unsupported** account controls | F,R |
| `/recruiter/dashboard` | Recruiter dashboard / `Dashboard` | Recruiter / Recruiter | — | Scoped Demo | D | Assigned-company task summary | F,R |
| `/recruiter/company` | Company / `Detail` | Recruiter / Recruiter | — | Scoped Demo | D | Review-only, no material edit | F,R |
| `/recruiter/institutions` | Partnerships / `Participation` | Recruiter / Recruiter | — | Scoped Demo | D | Request; officer decides | F,R |
| `/recruiter/drives` | Assigned drives / `Drives` | Recruiter / Recruiter | — | Scoped Demo | D | Search/filter/review | F,R |
| `/recruiter/drives/create` | Draft / `CreateDrive` | Recruiter / Recruiter | — | Scoped Demo | D | Create/submit limited draft | F,R |
| `/recruiter/drives/:driveId` | Drive detail / `DriveReview` | Recruiter / Recruiter | `driveId` (`quay-software`) | Scoped Demo | D | Review terms and approval | F,R |
| `/recruiter/drives/:driveId/edit` | Drive edit / `DriveReview` | Recruiter / Recruiter | `driveId` (`quay-software`) | Scoped Demo | D | Review-only material fields | F,R |
| `/recruiter/applicants` | Applicants / `Applicants` | Recruiter / Recruiter | — | Scoped Demo | D | Search/filter assigned candidates | F,R |
| `/recruiter/applicants/:applicationId` | Candidate / `Detail` | Recruiter / Recruiter | `applicationId` (`app-quay-platform`) | Scoped Demo | D | Scoped timeline, notes not exposed | F,R |
| `/recruiter/shortlists` | Shortlists / `Shortlists` | Recruiter / Recruiter | — | Scoped Demo | D | Add/remove shortlist | F,R |
| `/recruiter/pipeline` | Pipeline / `Shortlists` | Recruiter / Recruiter | — | Scoped Demo | D | Reasoned reject/advance/select | F,R |
| `/recruiter/assessments` | Assessments / `Assessments` | Recruiter / Recruiter | — | Scoped Demo | D | Create/assign/attend/result | F,R |
| `/recruiter/interviews` | Interviews / `Interviews` | Recruiter / Recruiter | — | Scoped Demo | D | Schedule/reschedule/conflict check | F,R |
| `/recruiter/evaluations` | Evaluations / `Evaluations` | Recruiter / Recruiter | — | Scoped Demo | D | Draft/final; notes recruiter-only | F,R |
| `/recruiter/offers` | Offers / `Offers` | Recruiter / Recruiter | — | Scoped Demo | D | Issue/withdraw, view responses | F,R |
| `/recruiter/analytics` | Analytics / `Analytics` | Recruiter / Recruiter | — | Scoped Demo | D | Derived assigned counts | F,R |
| `/recruiter/reports` | Reports / `RecruiterReports` | Recruiter / Recruiter | — | Scoped Demo | D | Seven CSV datasets, scoped/export parity | F,R |
| `/recruiter/notifications` | Notices / `Notifications` | Recruiter / Recruiter | — | Scoped Demo | D | Local read state/links | F,R |
| `/recruiter/settings` | Settings / `Settings` | Recruiter / Recruiter | — | Scoped Demo | D | Read-only identity/activity + theme | F,R |
| `/design-system` | Showcase / `DesignShowcasePage` | Preview / `PreviewRoutes` | — | Local UI fixtures | D | Interactive control examples | F,R |
| `/preview/student` | Concept / `StudentPreviewPage` | Preview / `PreviewRoutes` | — | Concept | D | Independent design example | F,R |

`/student`, `/officer` and `/recruiter` redirect to their respective dashboards; `/recruiter/recruitment` redirects to `/recruiter/pipeline` and the requested `/recruiter/shortlisted` redirects to the existing canonical `/recruiter/shortlists`. All branches have wildcard recovery. Public wildcard displays a branded 404; production has only 11 canonical public/auth/status routes plus this fallback. `/officer/students/:studentId`, `/officer/companies/:companyId` and `/officer/drives/:driveId` work at those URLs, but their source calls the parameter `:id`; the URL value, not the parameter's spelling, is externally relevant. No unrelated duplicate page patterns were found. `PageBoundary` is a render-error recovery component, not a normal route.

No route list proves every navigation link correct or every officer operation implemented. Invalid IDs and wildcard paths receive separate browser assertions in the final spec. The static `announcement` reducer branch is not reachable from the present officer screen; it must not be described as an available publishing workflow. For exact image paths and browser state, see `docs/screenshots/phase-2f/final/index.md` after the capture test completes.

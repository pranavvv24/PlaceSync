# Shared demonstration domain (Phase 2E)

The development-only `/student/*`, `/officer/*`, and `/recruiter/*` routes share one in-memory `DemoProvider` while the tab stays within the workspace. A reload or exit resets all synthetic records; only the theme persists. `seed.js` fixes the demo clock at 14 February 2027, 09:00 IST. No business transaction or authorization request reaches Spring.

## Record ownership and projections

- `student.applications`, `student.interviews`, and `student.offers` hold the current shared recruitment records. Student decisions are applied by `studentReducer`; officer summaries and recruiter metrics derive from these records.
- `recruiter.drives` holds company-owned proposals and assignments; officer publication copies a reviewed drive into `student.drives` for discovery. This duplication is a known non-normalized boundary; material revisions need a single canonical drive record and versioning.
- `recruiter.assessments`, `assessmentResults`, and `evaluations` contain human-entered records. Student-facing assessment results appear as application timeline entries. Recruiter-only evaluation notes never enter the student state.
- `useRecruiter` projects only assigned drives belonging to the current company and their applications, interviews and offers. `buildRecruiterReport` independently repeats this scoping before preview/export. This is **not security**: browser code and synthetic state can be changed by the user.
- Officer review uses an explicit `actor: 'officer'` demonstration command; the browser can forge this. A future server must derive identity from the authenticated principal, deny by default, and enforce role **and** resource ownership.

## Request/data flow example

1. Recruiter submits a draft (`Workflows.jsx` → `useCommand.js` → `demoCommand` in `commands.js`). The command checks approved participation and the assigned company drive.
2. Officer approves then publishes (`ApprovalQueues.jsx` → shared reducer). Students discover the published drive through `Discovery.jsx` and `rules.js`.
3. The student applies (`studentReducer`). The shared provider adds recipient-specific notices. Recruiter shortlist/assessment/interview/evaluation commands update the same application and appointment records.
4. A selected candidate may receive one offer. Only the student reducer accepts or declines it; the provider notifies the officer and assigned recruiter. `officerMetrics` distinguishes total offers, distinct recipients, and accepted placements.
5. `reports.js` constructs rows once. The `DataTable` renders those exact selected columns and `serializeCsv` emits them; potential spreadsheet formulas are prefixed with an apostrophe before display/export.

Interview overlap uses half-open intervals `[start, start + duration)`, so adjacent appointments are permitted; only scheduled appointments block a slot. Assessment thresholds and structured evaluation scores do not automatically advance, reject, or select anyone. Simulators use academic snapshots and never persist verification decisions.

The `recruitment` URL redirects to the canonical `pipeline` screen without creating another reducer. All 19 requested recruiter route patterns and the existing canonical alias are checked in [`recruiter-browser.spec.js`](../frontend/tests/recruiter-browser.spec.js); acceptance and decline use separate reset browser contexts in [`recruiter-cross-role.spec.js`](../frontend/tests/recruiter-cross-role.spec.js). Recruiter report filters use authorized company drives, institution, candidate department, date and status; the same selected rows/columns are previewed and exported. Shared `DataTable` now announces empty search results in a table row. The [final verification record](phase-2e-verification.md) distinguishes the 92/92 frontend run, Maven 3/3, authenticated SQL, HTTP liveness and screenshot evidence. Company profile and material drive editing are read-only, not accepted business mutations.

## Spring integration boundary (planned, not implemented)

In the existing modular Java 21 Spring Boot monolith, controllers under `/api/v1` should validate DTOs; services should own transactions and deterministic eligibility/policy rules; repositories should enforce scoped queries. Add audited institutional participation and drive version transitions, recruiter-drive assignment checks on every candidate operation, optimistic versioning for offers, restricted document access, and idempotent notification outbox delivery. Keep evaluation internal notes in a separate authorized projection. Produce reports server-side from the same filtered query and CSV escaping rules, with record limits and audit events. Do not trust client-supplied `actor`, company IDs, or candidate IDs.

# Phase 2F final verification — Batch 8 working record

**Status: IN PROGRESS.** This is an evidence ledger, not a Phase 2 sign-off. If any required condition remains unverified or a Phase 2D feature is missing, mark Phase 2 incomplete in the completion report. Work is development-only; the production app continues to expose only public/auth/status pages.

## Evidence so far

| Check | Actual observation |
|---|---|
| Source audit | Read actual public/role router, layouts, public claims, shared `DemoProvider`, seed, scoped recruiter context, officer screens and representative existing specs. Inventory: 69 canonical templates, redirects/wildcards separately. |
| Prior Batch 1–6 final full UI runs | Historical records: 96/96, 100/100, 104/104, 109/109, 111/111, 116/116. These overlap and are **not** Batch 8 results. |
| Prior Batch 7 focused suite and attempted full run | `phase-2f-accessibility.spec.js` **8/8**; 26 tagged axe route/theme checks with zero recorded violations after fixes. The earlier background full run reported **four failures** among its first 121 scheduled cases, then timed out after 30 minutes with exit 143; no completed full-suite result. The separate Batch 8 run is pending. Do not claim Batch 7 full sign-off. |
| `npm --prefix frontend run lint` during Batch 8 | Passed on final source after shortlist alias and officer-nav fixes; no lint errors. |
| `npm --prefix frontend run build` | Passed on final source, 2336 modules; production exclusion checked again by the running full suite. |
| Final screenshot/route test | Initial `frontend/tests/phase-2f-final.spec.js` **2/2 passed** (2.1 min); after alias and navigation fixes, **2/2 passed** again (2.2 min), capturing **81 actual Edge PNGs**: 69 canonical desktop templates plus 12 state/theme/phone images; `docs/screenshots/phase-2f/final/index.md` lists route, viewport, theme and file. |
| Production static files | Latest assets: main JS 289,431 B; status/Axios 66,021 B; auth 8,903 B; CSS 39,245 B. Bundled Inter subsets. No canonical role-demo IDs among searched JS assets. Generic Axios `password=` implementation is **not** a bundled app credential. |
| Backend, SQL, HTTP | Batch 8 `.\backend\maven.cmd verify`: **3/3**, Java 21, BUILD SUCCESS (Flyway optional metadata 401 and Mockito future-agent warnings nonfatal). Docker Engine 29.3.1; authenticated SQL → `placesync`, `placesync_dev`, `1`; separate HTTP health → `UP`. No backend/schema source changed. |

## Previous-batch requirement classification

| Batch | Classification | Evidence and constraint |
|---|---|---|
| 1 — shared design system | Completed and verified for approved presentation | Shared tokens/controls/shells and historical full 96/96; see Batch 1 gallery. Does not implement officer business rules. |
| 2 — student refinement | Completed and verified for development demonstration | 16 route templates, student/browser/rules suites, 100/100 historical; simulation is local. |
| 3 — officer presentation | Completed and verified **for presentation only**; Phase 2D **partially implemented** | 21 rendered routes, honest unavailable states; 104/104 historical. Import, correction, policy edit, reports, announcement and staff drive edit are missing. |
| 4 — recruiter presentation | Completed and verified for approved demo | 19 canonical templates, scoped workflows/reports, 109/109 historical. Company/material drive edit review-only. |
| 5 — dashboards | Completed and verified for in-memory synthetic metrics | Three roles, derived counts, 111/111 historical; no genuine institutional history. |
| 6 — responsive | Completed and verified at tested viewports | 29 routes × 10 sizes, 76 matched route screenshots, 116/116 historical; no physical-device/zoom certification. |
| 7 — theme/accessibility | Focused checks completed; full regression **not passed** | 8/8 focused, light/dark measured contrast and 26 axe scans; the attempted full suite reported four failures and timed out before completion. The Batch 8 full run is a separate gate. |

## Workflows A–G and negative boundaries

`recruiter-cross-role.spec.js` and domain/reports/browser tests cover A participation approval, B publication, C application/shortlist, D assessment/interview/evaluation and E issued/accepted/declined offer including policy and scoping in the same tab. These are synthetic UI flows; final suite must rerun them. Domain tests include unauthorized recruiter drive/application operations, duplicate offers, invalid assessments and scheduling overlaps. Student tests cover duplicate applications, withdrawal, local PDF size/type and hypothetical isolation; recruiter CSV tests cover formula escaping and preview/export parity. Officer verification updates directory/queue only, **not** authoritative student academics (F blocked). Officer announcement route is unavailable even though a reducer branch exists (G blocked). Officer CSV import malformed/duplicate/formula tests are impossible because the import workflow is not implemented. Do **not** mark F/G/import as passed.

## Visual, accessibility and performance limits

Previous Batch galleries use actual installed Edge. The final test saved consistent 1440×900 light route screenshots, selected 390×844 dark and dark-theme dashboard/chart images, animation disabled and fonts settled, plus an image index. Compare only identical seed/theme/viewport captures; earlier Batch 2–4 presentation changes are intentional, while Batch 7 light secondary and chart-secondary changes are measured. Axe checks and keyboard sampling do not prove WCAG conformance; no manual NVDA, real zoom matrix, physical-device, Firefox/Safari or Lighthouse score is claimed. The production bundle numbers are raw byte sizes, not measured load time or user performance. No speculative memoization or architecture rewrite is justified by these sizes alone.

The `/status` image includes a **real last-checked clock time**, so it is not a pixel-stable baseline; use its connected/timeout/offline semantics and live browser assertion instead of a byte-for-byte image comparison. The other final captures use the fixed demo seed, date and theme, but the gallery currently records images rather than committing cross-platform `toHaveScreenshot` goldens. This avoids approving arbitrary regenerated pixels as correct. Layout/overflow/heading assertions plus a manually reviewed same-viewport pipeline pair provide regression checks; a future stable shared-component snapshot should be introduced only with a deliberately reviewed reference image.

**Inspected final images:** `final/recruiter/pipeline-1440-light.png` and `batch-4/after/pipeline-1440-light.png` show the same seeded row, table columns, action grouping and 1440×900 geometry; the Batch 8 change to row action *accessible names* does not alter visual labels. `final/officer/student-import-1440-light.png` versus `batch-3/after/students-import-1440-light.png` reveals one intentional correction: only “Bulk import” is highlighted now, not both its parent “Students” and the import link. The page still says CSV upload/validation is unavailable; visual polish does not complete import. Final trend chart keeps percentage axis, Indigo bars, named series and the exact-value table; final assessment form keeps the published-drive selector, thresholds and human-decision note; final mobile officer drawer stays within the phone width, though the viewport capture does not show every below-fold menu item. The prior Batch 5 student dashboard and Batch 7 light desktop screenshot retain the same action-first structure, with Batch 7's contrast-token change rather than a page redesign; those two images use different heights and are **not** pixel-matched baselines.

Further sampled prior batches: Batch 1's 1440 dark collapsed student shell keeps navigation/metric panels separate; Batch 2's 390 dark eligibility simulator separates verified academics from hypothetical inputs; Batch 6's 320 dark public header keeps icon, CTA and menu visibly apart, while its 320px officer table-end capture shows a keyboard-visible focus ring and wrapped row actions inside the table rather than page overflow; Batch 7's dark student concept retains a clearly labelled independent fixture and readable two-colour skill donut. This is manual visual sampling **across** all seven galleries, not exhaustive image-by-image approval.

Production build analysis after Batch 8 source edits: 2336 transformed modules; `index` JS **289.43 kB raw / 92.66 kB gzip**, status/Axios chunk **66.02 / 24.25 kB**, auth chunk **8.90 / 3.11 kB**, CSS **39.24 / 10.32 kB**. Inter Variable subsets are local Unicode-ranged assets. `npm --prefix frontend ls --depth=0` listed the existing direct runtime libraries and test/build dev tools once each; it is **not** a transitive dependency or real network waterfall audit. No duplicate direct runtime dependency, major asset/layout shift or console warning has been demonstrated by this static check. The status chunk includes generic Axios internals, not business state. No Lighthouse/equivalent score was obtained; no claim of optimized field performance is made.

## Pending final commands

Final full `npm --prefix frontend run test:ui` was started after final lint/build and source edits; **await its summary**, then record actual counts, failures, skips and fixes here. `git diff --check` produced only Windows LF/CRLF notices. See [route inventory](frontend-route-inventory.md), [technical debt](frontend-technical-debt.md), [frontend architecture](frontend-architecture.md) and [integration map](frontend-backend-integration-map.md).

### Late Batch 8 result, received during Phase 2G

The Batch 8 background job reported **2 failures among its first 36 cases**, both in `phase-2f-final.spec.js`, then the shell terminated the job at **30 minutes** (exit 143) without running the rest. It overlapped the older Batch 7 job; this undermines timing and failure attribution. Neither run has a passing full-suite summary. Phase 2G changes occurred **after** the job began, so this is not a Phase 2G regression result. A clean, non-overlapping rerun and focused diagnosis belong in [Phase 2G progress](plans/phase-2g-progress.md). Preserve this historical record rather than rewriting it as a pass.

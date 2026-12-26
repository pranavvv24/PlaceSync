# Phase 2C verification — 26 December 2026

## Scope and review links

The development-only [student portal](http://localhost:5173/student/dashboard) is reachable from **Open student portal demo** on the [live status page](http://localhost:5173/status). [Public website](http://localhost:5173/) and [account interfaces](http://localhost:5173/login) remain available. See the [route reference, workflow guide and learning notes](student-portal.md).

This review covers the 16 `/student/*` screens, their shared in-memory demo state, local resume handling and deterministic decision-support calculations. Phase 2D officer and Phase 2E recruiter portals, real authentication, uploads, persistence and server-side business actions remain unbuilt.

## Commands and evidence

| Check | Actual observation |
|---|---|
| `.\backend\maven.cmd clean verify` | Build successful on project Java 21; 3 tests, no failures, errors or skips. Repository metadata HTTP 401, empty-migration and Java-agent warnings were nonfatal. No backend source or schema changed. |
| Authenticated `SELECT current_database(), current_user, 1;` through the README `docker compose exec` command | Returned `placesync`, `placesync_dev`, `1`. Checked separately from HTTP liveness. |
| `Invoke-RestMethod http://127.0.0.1:8080/api/v1/health` | Running Spring backend returned `UP` with service and timestamp. |
| `npm --prefix frontend run lint` | Oxlint completed cleanly on the final code. |
| `npm --prefix frontend run build` | Vite production build succeeded (2336 modules transformed). |
| `npm --prefix frontend run test:ui -- --grep 'development entry' --repeat-each=3` | **3 passed (58.2s)** after the query-race fix, confirming the combined application search/status workflow repeatedly. |
| `npm --prefix frontend run test:ui` (final run on unchanged code after lint/build) | **52 passed (5.9m)** using installed Microsoft Edge, one worker. Includes 33 prior Phase 2A/2B regressions, 4 pure student-rule cases, 5 student workflow cases and the 10-case responsive/theme student route matrix. |
| In-app browser review | Opened all 16 student screens. Each showed the expected heading, had no page-level overflow at the review viewport and produced no warning/error console entries. |
| Local PDF check | A locally rendered PDF reported `application/pdf`; its blob URL became unusable after removal. The Playwright test also covers wrong type, oversized replacement, replacement retention and removal. |
| Filtered historical trends check | 2025 Electronics showed `44/68 (65%)`, `₹6.05 LPA`, 2 recruitment campaigns and 2 companies, matching the fixture. |
| Production exclusion | In the 52-case run, built `/student/*` URLs showed the public 404 and generated JS chunks contained none of the student fixture names/IDs. |

## Tests and captures

- `frontend/tests/student.spec.js` contains five workflow tests (development entry/apply/withdraw/notifications, profile/skills/academic isolation, interview calendar/offer comparison/policy/offer decisions/reset, local PDF handling, invalid routes/keyboard/production exclusion) and a matrix visiting all 16 routes at **375, 390, 768, 1024 and 1440 CSS px** in **light and dark** themes. It checks headings, active theme, page overflow, desktop sidebar/content bounds and console errors, and requires zero non-GET or `/api/` requests during student workflows.
- `frontend/tests/student-rules.spec.js` contains four pure tests covering weighted historical cohorts and missing observations, fixture relationships and academic boundaries, normalized skill coverage and policy thresholds, and reducer repeat/closed/ineligible/expired/terminal transitions.
- Regenerated real full-page captures: **32 route captures** in `docs/screenshots/phase-2c/` — each route at `1440px light` and `390px dark`. Two auxiliary review captures are also stored there: `student-mobile-navigation.png` and `offer-confirmation-mobile.png`. Representative desktop and mobile captures were inspected after regeneration; they show the synthetic-data labels, fixed demo clock, readable light/dark palettes and stacked mobile layout.

## Issues found and corrected

1. **Rapid list-filter update race.** In `Discovery.jsx`, successive search/status changes could overwrite an earlier pending URL update, losing the search term and showing two active applications instead of one. `useQuery().change()` now merges from `window.location.search` so each control composes with the latest URL. Verified by the regression assertion and three repeated workflow runs.
2. **Select accessibility.** Custom select controls now derive stable label/control IDs through `FormField`, keeping their accessible names and focus behavior consistent.
3. **Calendar and policy interaction details.** Calendar month selection was corrected at month boundaries; the policy-impact disclosure was adjusted so all before/after checks remain inspectable before changing the sample policy.
4. **Offer dialog on mobile.** The confirmation dialog now summarizes which drives change access before showing expandable details, so the effect of an offer decision is visible without expanding every item.
5. **Test synchronization and coverage.** Offer-comparison assertions wait for explicit named checkboxes; a weighted historical-cohort test was added alongside the missing-observation case.

The first full run of the then 51-case suite reported **49 passed, 2 failed**. One failure was the real query race above; the other followed test synchronization after the offer/policy UI adjustments. Both were corrected, then lint, build, the focused repeated check and the full 52-case suite passed on the final code.

## Limitations

- Automated browser checks used installed Microsoft Edge/Chromium and the local in-app browser. Firefox, Safari, assistive-technology sessions, remote CI and deployment were not verified. Keyboard, responsive and semantic-token checks do not establish WCAG conformance.
- The student portal is an explicitly synthetic, development-only demonstration. State is held in memory and resets on refresh, exit or **Settings → Reset student demo**; only the theme choice persists. There are no business API calls, real accounts, server uploads, PDF parsing, emails, persistence or transactions.
- PDF type/size validation in the browser is UX only; a future service must validate uploads, enforce ownership and store documents privately.
- Eligibility, policy, skill coverage and historical trends are illustrative calculations over demo fixtures, not authoritative placement decisions or hiring forecasts.
- Comprehensive visual refinement and officer/recruiter portals are reserved for Phase 2D–2F and were not started.

## Reproduce

Start Docker Desktop, PostgreSQL and the Spring backend as documented in [README](../README.md), then:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:ui
```

Build before testing so the production-exclusion checks inspect current `dist/assets`. Playwright reuses the development server on `5173` or starts it, and starts the production preview on `4173`. It uses installed Edge by default; set `PLAYWRIGHT_CHANNEL` for another installed compatible browser. The suite regenerates the 32 route captures under `docs/screenshots/phase-2c/`.

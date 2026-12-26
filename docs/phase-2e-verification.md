# Phase 2E verification record

## Scope and status

Final verification is **in progress**. No backend recruiter endpoints, persistence, authentication, or secure authorization are claimed. The student, officer and recruiter workspaces are synthetic and development-only. Phase 2D officer administration is not signed off, and Phase 2F has not started.

## Commands and evidence

| Command | Result |
| --- | --- |
| `npm --prefix frontend run lint` | Passed with no warnings after report/route changes. Repeat after final edits. |
| `npm --prefix frontend run build` | Passed after the last assessment/command/print changes: Vite transformed 2336 modules, generated production entry and CSS. |
| `npm --prefix frontend run test:ui -- recruiter-reports.spec.js recruiter-cross-role.spec.js` | First run: 4 passed, 2 failed due ambiguous test locators. Second run: 5 passed, 1 failed (assessment drive not selectable in new-drive lifecycle); fixed with assigned-drive selector. |
| `npm --prefix frontend run test:ui -- recruiter-cross-role.spec.js` | 2 passed (1.6 min) after the assessment drive selector fix; full journey starts at institutional participation and ends with student offer response and officer analytics. |
| `npm --prefix frontend run test:ui -- recruiter-domain.spec.js recruiter-batch1.spec.js student-rules.spec.js` | Earlier Batch 1 focused run: 12 passed; rerun against final source pending. |
| `npm --prefix frontend run test:ui` | Earlier Batch 1 run: **60 passed, 3 failed** (18.6 min). One ambiguous officer table selector was corrected; the other two were Playwright artifact `ENOENT` errors during overlapping test runs. The final unchanged-source rerun remains pending. |
| `npm --prefix frontend run test:ui -- recruiter-browser.spec.js` | Initial 180-second shell timeout: 19-route smoke passed (28.5s), then the run was terminated before responsive tests completed. Rerunning with a 600-second timeout; final result pending. |

Browser integration uses installed Edge from the Playwright config; no browser was downloaded. The in-app browser attempt at `http://localhost:5173/recruiter/dashboard` timed out before navigation committed, so browser claims must be based on executed Playwright checks, not that attempted navigation. The existing Vite server was reused; a second server attempt was refused by Vite's command lock. HTTP liveness, authenticated SQL and backend Maven verification are separate checks and are **not** inferred from these frontend results.

- `docker info --format '{{.ServerVersion}}'`: Docker Engine 29.3.1 (no database startup was needed).
- `(Invoke-RestMethod -TimeoutSec 5 http://127.0.0.1:8080/api/v1/health).status`: `UP` (HTTP liveness, not a SQL assertion).
- `'SELECT current_database(), current_user, 1;' | docker compose exec -T db sh -c 'PGPASSWORD=$POSTGRES_PASSWORD psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U $POSTGRES_USER -d $POSTGRES_DB'`: returned `placesync`, `placesync_dev`, `1` through authenticated SQL.
- `.\backend\maven.cmd verify`: started on Java 21.0.13.1 and reached Spring/JPA initialization; shell stopped it after a 180-second timeout while browser tests were running. No pass claimed; rerun with adequate timeout.

## Scenario inventory

`recruiter-cross-role.spec.js` covers participation approval, drive submission/approval/publication, student discovery/application, recruiter and officer visibility, shortlist, assessment assignment/score, interview, evaluation draft/final, selection, offer issuance/acceptance, recipient notices and officer analytics in the same tab. `recruiter-batch1.spec.js` and `recruiter-domain.spec.js` cover rejected stage transitions, atomic bulk failures, duplicate offers, score ranges, overlap/adjacency, company assignments, missing IDs and private notes. `recruiter-reports.spec.js` checks the seven datasets, filters, selected columns, preview/CSV equality, actual download, print media presentation and formula injection protection.

## Boundaries and next service integration

Browser-only scope checks are educational. Spring must enforce role plus assignment for every resource, use immutable drive versions for reviewed criteria, maintain an authoritative academic record, protect private evaluations, atomically apply offer policy, audit transitions, and generate scoped CSV server-side. Only theme preference persists locally; no business data is written to the API. Automated checks do not establish full WCAG conformance.

# Phase 2B verification — 26 December 2026

## Scope and review links

The [public website](http://localhost:5173/), [sign-in](http://localhost:5173/login) and [onboarding](http://localhost:5173/register) are reviewable locally. The [live health screen](http://localhost:5173/status) retains its actual Spring request and retry. Account, invitation, recovery and contact interactions are explicitly local demonstrations. See the [route reference, implementation guide and learning exercises](public-website-auth-ui.md).

## Commands and evidence

| Check | Actual observation |
|---|---|
| `docker desktop start`, `docker info --format '{{.ServerVersion}}'`, `docker compose up -d --wait` | Engine initially unavailable; started installed Docker Desktop. Engine 29.3.1 responded and Compose reported the database healthy. |
| Authenticated `SELECT current_database(), current_user, 1;` via the README `docker compose exec` command | Returned `placesync`, `placesync_dev`, `1`. Separate from HTTP liveness. |
| `.\backend\maven.cmd clean verify` | Build successful on project Java 21; 3 tests, no failures, errors or skips. Nonfatal repository metadata HTTP 401, empty migration and Java-agent warnings. No backend source/configuration changes. |
| `.\backend\maven.cmd spring-boot:run`, `Invoke-RestMethod http://127.0.0.1:8080/api/v1/health` | Running backend returned `UP`. |
| `npm --prefix frontend run dev`, `npm --prefix frontend run lint`, `npm --prefix frontend run build` | Vite served locally, Oxlint clean after the fix below, production build succeeded. |
| `npm --prefix frontend run test:ui` (final run after rebuild) | **33 passed in 2.3 minutes**, installed Edge, one worker. All 17 Phase 2A regressions and 16 new cases passed. No page-level overflow or console warnings/errors in the public/auth responsive matrix. |
| Browser review | Opened landing and all six account routes. In a fresh in-app tab the seven titles matched their routes and console inspection returned zero warnings/errors. An earlier hot-reload warning followed a hook dependency edit during development. |
| Additional installed-Edge check | At 320 CSS px with reduced motion, submitted empty and valid drafts on login, each onboarding intent, forgot/reset, invitation and contact. Inline errors were present; no page overflow in those error states. Valid submissions made no write or API requests. |
| Render failure recovery | Blocked the local auth module in a separate Edge page. The generic error boundary appeared, and **Return home** loaded the landing page. |

## Tests and captures

- `frontend/tests/design.spec.js` retains the 17 Phase 2A cases, with the health test following the workspace status link and production paths expecting the new branded 404.
- `frontend/tests/public.spec.js` covers navigation, FAQ keyboard use, drawer focus and theme persistence, contact, legal, 404, built production routes and development fixture exclusion. Its matrix visits eleven destinations at 375, 390, 768, 1024 and 1440 CSS px in light and dark themes.
- `frontend/tests/auth.spec.js` covers validation and correction, visibility, checking state, local preference, role changes, password confirmation, recovery, resend and example invitation/verification states.
- Real full-page browser captures: [desktop landing](screenshots/phase-2b/landing-1440-light.png), [mobile landing](screenshots/phase-2b/landing-390-dark.png), [desktop onboarding](screenshots/phase-2b/register-1440-light.png), [mobile login](screenshots/phase-2b/login-390-dark.png). The [capture folder](screenshots/phase-2b/) includes both views of the landing page and each of the six account routes (14 PNGs).

## Issues found and corrected

1. Oxlint identified a shared constant exported from a component module. Moved the empty password-pair shape alongside the validation rules.
2. The first UI run had **32 passes, 1 failure**. Its login assertion mistook Vite's GET of `/src/api/axiosClient.js` for an API call. It now checks the actual `/api/` pathname prefix and non-GET methods. The health screen is lazy-loaded independently.
3. Visual inspection caught the theme labels crowding the mobile auth wordmark even though the page width assertion passed. Small auth headers now show labelled icon buttons and the matrix checks the actual brand/control bounds. Removed the page-sized outline on programmatic main focus; interactive controls retain focus indicators.

## Limitations

Browser testing used installed Microsoft Edge/Chromium and the local in-app browser. Firefox, Safari, assistive-technology sessions, legal review, deployment/hosting behavior and remote CI were not verified. Keyboard, semantic contrast and responsive checks do not establish WCAG conformance. No business accounts, real invitations, delivery service or session security are implemented. Phase 2C is outside this review.

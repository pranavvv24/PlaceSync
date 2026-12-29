# Frontend architecture and Phase 2F handoff

## Purpose and boundaries

The current React/Vite UI is a **development-only demonstration of three placement roles**, plus production-available public information, account-interface previews and a real health screen. This architecture lets students learn and review complete in-memory journeys without mistaking browser state for identity, institutional evidence or persistent records. Phase 2D administration is **not complete**; consult [officer limitations](officer-portal.md). No business endpoint is integrated, no JWT is generated and only `placesync.theme` survives reload.

## Dependencies and build

`frontend/package.json`: React 19 + React Router 7 render pages; Vite 8 builds; JavaScript ES modules (no TypeScript); Tailwind CSS v4's Vite plugin provides utilities; locally bundled Inter Variable provides type; Lucide supplies icons; Recharts draws student trend and concept charts; Axios requests **only** the backend health endpoint. `@playwright/test` plus locally installed Edge exercise development and built production views. `@axe-core/playwright` is development/test-only. The lockfile pins the installed dependency graph. Run `npm --prefix frontend run lint`, `npm --prefix frontend run build`, then `npm --prefix frontend run test:ui` with the Phase 1 backend/database running for the status case. Vite dev runs on 5173, production preview on 4173. The project's Spring/Maven backend and Java 21 are unchanged.

`App.jsx` defines public/auth/status routes and wraps only DEV routes in `DemoWorkspace` or `PreviewRoutes`. React's lazy imports keep them out of the production bundle. `AuthLayout` is lazy too. Within each role branch, nested `<Routes>` use a role layout and an `<Outlet>`; `useParams` resolves a record by ID. `PageBoundary` handles render failures and public fallback handles unknown URLs. [Every registered path](frontend-route-inventory.md) lists its availability, component, parameter and test evidence.

## Where to find responsibilities

| Folder/file | Responsibility |
|---|---|
| `src/main.jsx`, `App.jsx` | Providers, browser router, role/preview build boundary and lazy pages |
| `src/pages/public`, `src/pages/auth` | Informational website and local-only controlled account forms |
| `src/pages/{student,officer,recruiter}` | Route screens, presentation and local form controls |
| `src/features/demo/{seed,DemoProvider,DemoWorkspace}.jsx` | Fixed session seed and single cross-role reducer |
| `src/features/student/{data,state,rules,StudentProvider}.js(x)` | Student fixtures, local reducer, pure academic/skill/policy checks and scoped context |
| `src/features/recruiter/{commands,context,reports,useCommand}.js` | Validated scoped demo transitions, recruiter projection, seven report row projections and form feedback |
| `src/features/officer/context.js`, `pages/officer/ApprovalQueues.jsx` | Officer projection and review commands; **not** a full officer service |
| `src/components/layout` | Public/auth and role shells, sidebar, responsive drawer, active navigation and route focus |
| `src/components/ui`, `src/components/shared` | Named form/table/dialog/menu/tabs, visual primitives, theme/brand, role-neutral recruitment and dashboard presentation |
| `src/styles/{theme.css,public.css,student.css}`, `src/index.css` | Semantic tokens, responsive layout and shared focus/reduced-motion rules |
| `src/api/axiosClient.js`, `src/features/health/useHealth.js` | One timed Axios client and abortable health GET/retry; **not** business transport |
| `src/features/preview` | Independent concept fixtures and component showcase |
| `tests/*.spec.js`, `playwright.config.js` | Domain and browser workflows, matrices, production exclusion, screenshot/axe capture |

## Data and request flow

For a working demo transition, a route component calls `useStudent().dispatch` or `useCommand().submit`; `DemoProvider` uses `studentReducer` or `demoCommand` and publishes a **new immutable state**. Student/officer/recruiter pages derive lists, notifications and metrics from that one session. On a role change through the account menu, `DemoWorkspace` stays mounted so changes are visible to each role; refresh or exit resets the seed. An unsuccessful recruiter command returns feedback and the old business state. `useRecruiter` filters drives by company assignment and applications by assigned drive; it is a *teaching projection*, not server authorization. Simulation inputs live in page state and call pure rules without dispatching an update to verified academics. Resume PDF bytes live in memory; object URLs are revoked.

Only `/status` has a network request. `useHealth` calls `api.get('/health', {signal})` on mount or manual retry, Axios uses `VITE_API_BASE_URL` (default `http://127.0.0.1:8080/api/v1`, timeout 5s), Spring responds with a health DTO, and the hook renders checking, connected, unexpected, timeout or offline. HTTP liveness does not prove an authenticated SQL connection; test them independently. Future resource APIs must replace demo operations only after contracts, server validation, role and ownership checks, transaction semantics, loading/error states and auditing are designed. See [integration map](frontend-backend-integration-map.md).

## UI and testing conventions

`ThemeProvider`/`theme-init.js` resolve light/dark/system before paint; CSS custom properties feed Tailwind and charts. `WorkspaceFrame` supports 248/76px sidebar and a native modal drawer below 1024px. Bento uses a 12-track desktop grid; dense record screens use semantic tables and contained phone scrolling. `FormField` labels inputs and connects errors; dialog traps/restores focus, menus/tabs support arrow keys, and reduced-motion CSS avoids pointless animation. See [theme](theme-system.md), [responsive](responsive-design.md), [accessibility](accessibility.md).

Route/domain tests verify state transitions, rejected commands, privacy, CSV safety and reset. Browser tests check genuine routes, keyboard/focus, light/dark/system, responsive widths and production exclusion. Screenshot tests save *actual Edge images*; a clean screenshot is not proof of a successful transaction and an axe pass is not screen-reader certification. The Batch 8 viewport library is indexed at `screenshots/phase-2f/final/index.md`; the later Phase 2G full-page workflow captures are indexed at `screenshots/phase-2g/index.md`. Phase 2G adds `features/officer/{import,commands,reports}.js`: officer directory owns the canonical academic record, while `StudentProvider` derives Mira's read-only academic projection. The command layer validates import/revision/policy/announcement and staff drive/stage/schedule transitions before updating the single session; the report projection drives filtered preview and CSV. New staff actions still require focused and complete regression, and none have server authorization.

## Exercise and interview practice

Exercise: Follow `/recruiter/drives/create` → `useCommand` → `demoCommand` → `DemoProvider` → officer queue → `student.drives` after publication. Identify where a backend transaction and authorization check would replace each browser action. Then inspect `/status` and explain why its loading/error lifecycle differs from a synchronous demo form.

Interview questions: Why must an application refer to a stable drive ID rather than a title? Why can't `useRecruiter` enforce ownership at an API boundary? Why does `import.meta.env.DEV` reduce production exposure but not authenticate users? Why do snapshot images need a known seed, theme, viewport and font state?

# Architecture

The browser renders a React application. BrowserRouter maps `/status` to DevelopmentStatusPage. Its useHealth hook sends a GET through a shared Axios instance. Cleanup cancels stale requests on unmount. The browser enforces CORS because the UI and API use different origins.

Spring Security checks the origin and route. HealthController maps HTTP to HealthService, whose immutable HealthResponse record defines the JSON contract. Spring serializes it, Axios parses it and React renders the resulting state. Cache-Control prevents stale status. The page checks on mount and manual retry only.

Boot starts a PostgreSQL connection pool. Flyway tracks migrations; Hibernate validates mappings. The liveness handler performs no SQL. A separate integration test queries PostgreSQL through the application datasource. This distinction lets operators isolate a database failure from a stopped HTTP server.

Future modules share a process and database so application and offer changes can use local transactions. Repositories encapsulate persistence. Services enforce rules and authorization; controllers validate DTOs. Introduce centralized domain error mapping with the first domain errors. Keep simulations pure by passing hypothetical inputs to the same rules as live evaluations.

## Phase 2A frontend foundation

ThemeProvider wraps the existing router. CSS variables in styles/theme.css define semantic values; Tailwind v4's @theme inline maps them to utilities. public/theme-init.js resolves saved or system appearance before rendering. Only the theme preference is persisted. Local Inter font files are bundled through Vite.

App.jsx conditionally imports features/preview/PreviewRoutes.jsx and its two page modules only in development. That layout owns ToastProvider and AppShell; the Outlet renders the design showcase or student concept. Production builds contain neither the preview route implementation nor its fictional records. Generic UI components remain reusable by public pages.

AppShell owns navigation collapse, mobile drawer and preview-role state. Navigation comes from config/navigation.js. A role change alters visual navigation only. Unimplemented entries open an explanatory dialog. StudentPreviewPage reads the shared immutable fixtures; counts are derived from those fixtures. FormExamples and TableExample own local state. This phase does not add business services or a demo backend.

Dialog uses native showModal to isolate the background, an explicit Tab cycle, Escape dismissal, scroll locking and focus restoration. Dropdown menus and tabs implement keyboard traversal. The table permits contained horizontal scrolling, while the overall page stays within the viewport. Theme-aware charts also have visible text equivalents.

## Phase 2B public and account interfaces

The public layout uses header and footer navigation around an Outlet. `/` renders the landing page without a network dependency on Spring. The six account routes share a lazy-loaded auth layout and page-local controlled forms. Submit handlers prevent native submissions and validate in memory. There is no identity context, simulated session, persistence adapter or auth service. A client-side wildcard handles unknown routes, including development-only paths in production. Read the [route and data-flow guide](public-website-auth-ui.md) for responsibilities and the future integration boundary.

## Phase 2C student workspace

`App.jsx` conditionally imports `features/student/StudentRoutes.jsx` under `import.meta.env.DEV`. A student provider owns one reducer for the lifetime of `/student/*`. Pages link related records by ID and derive metrics from that state. Immutable sample academic data and the fixed clock feed pure eligibility, skill and policy functions. Simulators only override local inputs. `WorkspaceFrame` owns drawer/collapse/focus behavior for both `StudentLayout` and the Phase 2A `AppShell`; the latter retains its role preview and placeholder actions. The public and auth layouts import neither the student layout nor its data. See [student portal](student-portal.md) for the future REST handoff.

## Phase 2E three-role demonstration

`App.jsx` now lazy-loads a development-only `DemoWorkspace` wrapping student, officer and recruiter routes. Its shared provider keeps tab-local student recruitment records and officer/recruiter projections. `StudentProvider` still scopes student-specific hooks and actions. A role switch inside the workspace keeps shared state; leaving or refreshing resets it. Production bundles exclude the demonstration entry and its seed records.

Officer review publishes a company proposal into student-facing drives. Recruiter commands are pure transition functions returning a result and unchanged state on failure; form feedback is shown in the recruiter workspace. Recruiter context filters assigned company resources, and reports reapply that scope. Browser filtering is educational only; authoritative identity/permission checks and persistence belong in Spring. See [shared domain](shared-domain.md) and [recruiter guide](recruiter-portal.md) for record ownership, flow, CSV safety and future service boundaries.

The recruiter router defines the 19 requested route patterns, with `/recruiter/recruitment` redirecting to the existing `/recruiter/pipeline` view. `RecruiterLayout` supplies active navigation and breadcrumbs through `WorkspaceFrame`; pages split read-only summaries from command-backed forms. Shared `DataTable` labels its horizontal-scroll region and captions the table, including an empty-result row. Reports scope and filter records once before column projection; preview, print and CSV consume the same rows. `serializeCsv` escapes formula-like fields and quotes commas, quotes and newlines. `recruiterMetrics` and `officerMetrics` aggregate the same applications and offers without equating issuance to acceptance.

The approved Phase 2E frontend demonstration passed [final verification](phase-2e-verification.md): 92/92 UI tests, five widths, three appearance modes and a 31-image browser gallery. Its company and drive-edit routes remain explicitly read-only. No backend business endpoint, authenticated permission enforcement or persistent recruiter audit exists; Phase 2D is not thereby signed off.

## Phase 2F final audit boundary

The [actual route inventory](frontend-route-inventory.md) identifies 69 canonical templates with their parameters, layouts, demo/production availability and functional status. [Frontend architecture](frontend-architecture.md) describes files, providers, CSS and request flow; the [preliminary integration map](frontend-backend-integration-map.md) raises Phase 3 entity questions without creating schemas or final API contracts. Presenting 21 officer paths does **not** implement CSV import, academic correction/synchronization, policy publication or announcement delivery; see [technical debt](frontend-technical-debt.md) and [completion decision](phase-2-completion-report.md). Only the health endpoint has a real frontend-to-backend request. Do not replace demo records with nonexistent APIs.

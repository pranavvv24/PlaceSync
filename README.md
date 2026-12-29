# PlaceSync

Intelligent Campus Placement & Decision Support Platform. The public website and account interfaces run locally without submitting account data. Phase 1 connectivity and Phase 2A development previews remain available. See [public routes and auth UI](docs/public-website-auth-ui.md), [Phase 2B verification](docs/phase-2b-verification.md), [design system](docs/design-system.md), [Phase 2A verification](docs/phase-2a-verification.md), [requirements](docs/requirements.md), [architecture](docs/architecture.md), [database](docs/database-design.md), [API](docs/api-design.md) and [roadmap](docs/development-roadmap.md).

## Review the UI

- [Student design concept](http://localhost:5173/preview/student)
- [Student portal demo](http://localhost:5173/student/dashboard) — development only. Try an application, skill comparison or hypothetical academic change. Records reset when you leave or refresh the workspace. [Student guide and route reference](docs/student-portal.md) · [Phase 2C verification](docs/phase-2c-verification.md).
- [Recruiter portal demo](http://localhost:5173/recruiter/dashboard) · [Officer review](http://localhost:5173/officer/dashboard) — development-only shared synthetic recruitment state. Switch roles within the same tab for participation, publication, applications, assessments, interviews and offer acceptance/decline. The seven recruiter reports preview and export company-scoped CSV. [Recruiter guide](docs/recruiter-portal.md) · [Shared domain](docs/shared-domain.md) · [Phase 2E verification](docs/phase-2e-verification.md) · [progress](docs/plans/phase-2e-progress.md).
- [Interactive design system](http://localhost:5173/design-system)
- [Phase 2F progress](docs/plans/phase-2f-progress.md) — Batches 1–6 verified; Batch 7/8 full attempts timed out and did not sign off Phase 2F. Phase 2G recovery is active. **Phase 2D officer work remains incomplete; Phase 2 is not signed off.** [Historical verification ledger](docs/phase-2f-verification.md) · [Completion decision](docs/phase-2-completion-report.md) · [Route inventory](docs/frontend-route-inventory.md) · [Frontend architecture](docs/frontend-architecture.md) · [Integration map](docs/frontend-backend-integration-map.md) · [Technical debt](docs/frontend-technical-debt.md) · [Learning guide](docs/learning/phase-2-frontend-guide.md).
- [Phase 2G recovery checklist](docs/plans/phase-2g-progress.md) — the development-only officer workspace now has local CSV import, linked academic revision/verification, synthetic policy drafts/activation and audience-targeted announcements. Staff drive/version, current-record reports and stage/schedule commands passed segmented focused checks; the complete regression is still pending. [Actual Edge workflow screenshots](docs/screenshots/phase-2g/index.md). **No production authorization or backend business APIs exist.**
- [Public website](http://localhost:5173/) · [Sign in](http://localhost:5173/login) · [Onboarding](http://localhost:5173/register)
- [Live backend connection](http://localhost:5173/status)

The two preview routes exist only in development. All companies, people, dates and metrics in them are fictional. The navigation role selector changes the design preview, not account permissions. Try the sidebar collapse control, light/dark/system appearance, mobile menu, table search, validation and dialogs.

## Windows / PowerShell

Use Node 24 + npm, Git, Docker Desktop with Linux containers, and JDK 21. The Windows launcher looks for a portable JDK in `.tools/jdk-21*` before using `JAVA_HOME`. For a fresh clone, extract a verified Temurin 21 Windows JDK there or set `$env:JAVA_HOME` to your JDK 21 directory for this shell. The Maven Wrapper downloads Maven automatically. First runs need internet access.

From the repository root, **only on a fresh clone**, create `.env` with a random password and install the locked frontend packages:

```powershell
node -e "const fs=require('fs'); fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('POSTGRES_PASSWORD=', 'POSTGRES_PASSWORD='+require('crypto').randomBytes(32).toString('hex')),{flag:'wx'})"
npm --prefix frontend ci
```

The exclusive create flag protects existing credentials. Compose reads `.env` from the project root. The launcher changes into backend, where Spring imports `../.env` as properties. Keep values simple, unquoted and single line. Shell environment overrides file values. Keep credentials private. Do not share expanded Compose output. Development uses the local database owner; provision a separate least-privilege application user before deployment.

### Start

Start Docker Desktop. In terminal 1 from the root:

```powershell
docker info --format '{{.ServerVersion}}'
```

After a server version appears:

```powershell
docker compose config --quiet
docker compose up -d --wait
.\backend\maven.cmd -v
.\backend\maven.cmd spring-boot:run
```

Terminal 2 from the root:

```powershell
npm --prefix frontend run dev
```

Open http://localhost:5173/status and check for **Connected**. API: http://127.0.0.1:8080/api/v1/health. Development docs: http://127.0.0.1:8080/swagger-ui/index.html and http://127.0.0.1:8080/v3/api-docs.

On Linux/macOS with JDK 21, run `sh mvnw spring-boot:run` or `sh mvnw clean verify` inside `backend/`. For a packaged launch, run `java -jar target/placesync-0.0.1-SNAPSHOT.jar` from `backend/` with Java 21.

### Verify

Keep PostgreSQL running. Stop the backend before `clean` if using the packaged jar.

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:ui
.\backend\maven.cmd clean verify
'SELECT current_database(), current_user, 1;' | docker compose exec -T db sh -c 'PGPASSWORD=$POSTGRES_PASSWORD psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U $POSTGRES_USER -d $POSTGRES_DB'
```

UI tests use installed Microsoft Edge through Playwright. Keep the backend and database running for the health regression. Build first: the production-exclusion tests inspect the latest build. Playwright reuses the Vite server or starts one, and starts a production preview on port 4173. Browser captures are under `docs/screenshots/phase-2a/`, `phase-2b/`, `phase-2c/`, `phase-2e/` and [`phase-2f/final/`](docs/screenshots/phase-2f/final/index.md); Batch 8 captured 81 final Edge images including all 69 canonical desktop templates. Failed traces stay in ignored `frontend/test-results/`. On other machines, configure `PLAYWRIGHT_CHANNEL` for an installed compatible browser. The Phase 2E frontend-scope run passed 92/92 browser/domain tests, lint, build and 3/3 Maven tests; see [historical verification](docs/phase-2e-verification.md). Batch 8's full regression is recorded separately in the [verification ledger](docs/phase-2f-verification.md). Officer Phase 2D remains incomplete and company/drive edit screens are read-only; browser scoping is not server authorization.

With Spring running:

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/v1/health
```

Stop each server with Ctrl+C and run `docker compose down` to keep data. Removing volumes deletes data. Changing `.env` after initialization does not rotate a password in an existing volume.

### Troubleshooting

- Check `docker compose ps` and `docker compose logs db` for database readiness. If 5432 is busy, change POSTGRES_PORT in `.env` and recreate the container with `docker compose up -d --wait`.
- For a changed API port, set SERVER_PORT and copy `frontend/.env.example` to `frontend/.env.local` with a matching public VITE_API_BASE_URL. Restart both servers. Use exactly the FRONTEND_ORIGIN address to open the UI.
- If Maven dependencies fail to download, check Maven Central connectivity and retry with `.\backend\maven.cmd -U verify`. `git check-ignore .env .tools` should list both paths.

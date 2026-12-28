# Officer portal — development-only administration

The `/officer/*` workspace uses synthetic, session-scoped records. The shared `DemoProvider` carries officer, student and recruiter state; route screens read the appropriate slice and existing commands update that state. Browser role switching does not grant backend permissions. No officer screen is evidence of a production authorization boundary.

Phase 2F Batch 3 refined presentation, navigation, responsive tables and truthful feature states. See [progress](plans/phase-2f-progress.md) for historical evidence. Phase 2G subsequently added local CSV import, policy editing and academic record-bound correction; **server reporting, officer drive administration and production authorization remain unavailable**.

Batch 5 keeps officer administration first and shows **only scheduled, future interviews** in the action centre; past completed appointments are not upcoming work. Zero-valued pending queues disappear, but real zero KPIs remain. The activity feed displays both labelled academic-verification events and structured command audit entries, with the date supplied by each event. Student verification updates the visible queue, verified count and department table in the same session. The accepted-offer ratio divides unique placed students by non-archived officer records, **not** total offers; it is a synthetic current-record comparison, not a historical placement rate. See [metric definitions and responsive layout](dashboard-design.md) and the Batch 5 screenshots.

## Route responsibilities

| Route group | Implemented presentation and action boundary |
|---|---|
| Dashboard | Current officer counts, shared offer metrics, verification by department, pending review links and session activity. No fabricated historical rates or eligibility totals. |
| Students, student detail, verification | Filterable directory/queue, canonical academic revision, officer correction/update/verify commands and local history. External evidence files still unavailable. |
| Companies, company detail | Filterable synthetic directory and existing recruiter participation review. Details resolve the URL ID, but relationship history is unavailable. |
| Drives, drive detail, edit | Live recruiter approval/publication queue and searchable published opportunity directory. Details bind to the current drive and display its criteria. Edit is explicitly read-only. Officer creation and version history are unavailable. |
| Applications, recruitment, interviews, offers | Existing shared student/recruiter records in named tables. The offer counts use `officerMetrics`; officers cannot respond to offers. No officer stage or interview scheduling command is introduced. |
| Analytics | Live synthetic offer outcomes and exact counts of issued offers, distinct recipients and accepted recipients. No historical placement trends or inferred hiring forecasts. |
| Reports | One clearly labelled fixed example. The sample table and sample CSV represent the same one record; filtering and operational reporting are unavailable. |
| Notifications | Existing local mark-all-read dispatch, unread-only presentation and category/status text. |
| Import, policies, announcements | Phase 2G local CSV parse/map/validate/import; versioned synthetic policy drafts and activation; audience-targeted local announcements and notices. |
| Settings | Account preferences remain explicitly unavailable; shared shell theme switcher works. |

## Data flow and UI choices

`OfficerRoutes` selects the officer shell and `OfficerPage`. `useDemo` supplies student, recruiter and officer records to the dashboard, drives and analytics; `useOfficer` reads officer records and dispatches existing verification/read actions. `ApprovalQueues` validates review actions through `demoCommand`, then dispatches approved commands; its feedback lives outside each disappearing queue row. `OfficerOperations` displays shared applications, interviews and offers without a new state store. No business HTTP requests are made.

The shared `WorkspaceFrame`, `WorkspacePage`, `Card`, `MetricCard`, `DataTable`, `StatusBadge`, `FormField` and `Pagination` provide common semantics and theme styling. Officer directory search/filter tools are local to each directory, with reset and count. Table captions name each dataset; responsive overflow stays within `.table-scroll`, while the document itself has no sideways scroll at the five reviewed widths. Search and filter controls have visible labels; review actions include the student name. The desktop sidebar groups tasks by institutional purpose; the existing collapsed sidebar, phone drawer, theme switcher, notifications and account menu are reused.

### Known limits

The demonstration records do not support accurate per-student eligibility totals across all directory-only IDs, historical officer placement rates, stage conversion, compensation distribution or company-driven placement statistics. Institution-level verification from authoritative evidence, Excel workbook import, officer-drive editing, staff stage/schedule changes and live report parity remain incomplete. The one-row report CSV is a **sample**, not an operational export. Synthetic history and backend authorization must never be inferred from a green browser test. Keyboard and automated checks are not a manual screen-reader/WCAG 2.2 AA audit.

For practice, add a new labelled synthetic directory field and verify search, empty state and narrow-table containment. Interview questions: Why must distinct placed students be counted separately from offers? Why is a fixed sample report unsafe to present as an institutional export? Why can a frontend approval flow not establish server authorization?

## Phase 2G functional recovery

The previous route table and Batch 8 notes describe the **pre-recovery baseline**, not current import/policy/announcement behaviour. `students/import` now accepts a local synthetic CSV up to 1 MiB / 500 rows, parses quoted values, maps ten required fields, validates identifiers, departments, year, grades, CGPA and backlogs, detects in-file and directory duplicates, previews every row and excludes invalid rows. The error CSV is escaped against spreadsheet formula interpretation. Confirmation commits valid records **pending** verification, adds them to the officer directory and logs local activity. Excel workbooks, server upload and database persistence are not implemented.

`students/:id` provides officer-only demo commands for academic update, correction request, revision review and verification, with a reason, revision history, notifications and current-status guard. The canonical officer student record is projected to the represented student by stable ID; pending records cannot pass new eligibility checks. Prior applications, interviews and offers are **not** rewritten. Evidence still has to be checked outside this demo. Other imported/directory IDs have no invented student accounts.

`policies` presents the synthetic active rule, editable versioned drafts, preview, validation and activation. Existing `single`, `higher`, `multiplier` and `dream` presets are reused; conflicting exception fields are rejected. Drafts have no effect until activation; no old offer is silently invalidated. `announcements` provides title/content/audience drafts and one-time publication to Students, Recruiters or Both, gated by the existing approved recruiter relationship. Student/recruiter notices contain the text and independent read states; officer history records publication. No email, SMS or push is sent. These are *frontend demonstration* commands, not authenticated institutional administration.

**Still missing for full Phase 2D:** officer drive creation/material editing and versioning, operational institutional reports (the old one-row sample remains), staff stage/schedule administration and real evidence upload. Settings remains a truthful unavailable account screen. See [Phase 2G checklist](plans/phase-2g-progress.md), [technical debt](frontend-technical-debt.md) and [screenshot index](screenshots/phase-2g/index.md).

**Learn it:** `OfficerAdministration.jsx` collects local form drafts, `features/officer/import.js` parses/validates CSV, and `features/officer/commands.js` applies domain transitions in the shared reducer. `StudentProvider` derives academics from the canonical officer record; no second writable academic dataset exists. *Exercise:* import one valid and one invalid synthetic row; inspect the error report, then verify the imported record. *Interview questions:* Why recheck duplicates at commit time? Why must a draft policy not alter an already accepted offer? Why is a browser-supplied `actor` insufficient for server security?

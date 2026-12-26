# Recruiter portal guide — Phase 2E development demo

Open [localhost:5173/recruiter/dashboard](http://localhost:5173/recruiter/dashboard) while Vite is running. The portal is synthetic, development-only, and resets on refresh. It does not create a recruiter account or authorize any real company. Switch to officer and student workspaces through the account menu **within the same tab** to retain shared state.

## Purpose and workflow

Recruiters request participation, prepare drive drafts, and wait for officer review. Officers approve participation, then approve and publish submitted drives. Students discover published opportunities and apply. Recruiters see only assigned company applications, make explicit shortlist/stage decisions, assign assessments, schedule interviews, record structured feedback, select candidates, and issue offers. Students alone accept or decline offers. Officer and recruiter metrics derive from the same current records; score thresholds never make hiring decisions.

## Route reference (19 patterns)

| Route under `/recruiter/` | Purpose |
| --- | --- |
| `dashboard` | Current company funnel and actions |
| `company` | Read-only synthetic company profile |
| `institutions` | Participation request and review status |
| `drives` | Assigned drives, state and application counts |
| `drives/create` | Draft and submission |
| `drives/:driveId` | Assigned proposal and review state |
| `drives/:driveId/edit` | Review proposal and submit eligible drafts (material editing not yet supported) |
| `applicants` | Assigned applicant search and current stage |
| `applicants/:applicationId` | Scoped candidate timeline |
| `shortlists` | Add/remove shortlist |
| `pipeline` | Advance, select, reasoned reject, atomic bulk advance |
| `assessments` | Schedule, assign, attend, score and complete |
| `interviews` | Schedule, reschedule, complete, cancel with interval checks |
| `evaluations` | Draft/final 1–5 rubric, feedback and private notes |
| `offers` | Issue/withdraw and read student response |
| `analytics` | Derived assigned-company counts |
| `reports` | Filtered preview, selected columns, CSV and print |
| `notifications` | Recipient-specific read state |
| `settings` | Read-only identity and activity history |

## Important files and walkthrough

`frontend/src/features/demo/{seed.js,DemoProvider.jsx,DemoWorkspace.jsx}` provide the fixed fixture and shared reducer, loaded only under development routes from `App.jsx`. `features/recruiter/commands.js` returns `{state,result}`; failed transitions preserve state. `features/recruiter/context.js` narrows the workspace to assigned drives and their applications. `features/recruiter/reports.js` composes seven report datasets; `pages/recruiter/RecruiterReports.jsx` passes the same rows to the preview and CSV serializer. `pages/recruiter/Workflows.jsx` connects the local forms. `pages/officer/ApprovalQueues.jsx` gates publication. Student rules in `features/student/rules.js` evaluate eligibility and offer policy without persisting simulations.

In `commands.js`, inspect `assigned` and `appFor` before the `application/*` cases. The transition checks reject non-active or unrelated records, duplicate offers, out-of-range scores and colliding interviews. Bulk advance preflights on a temporary state and returns the original state on any failure. Evaluation revisions are recruiter-only; published results go into the student's application history, without recruiter notes.

CSV strings beginning with formula markers (including after whitespace/control prefixes) are apostrophe-prefixed before preview **and** export; fields are quoted, embedded quotes doubled, and line endings are CRLF with UTF-8 BOM. This is a frontend export demonstration, not a guarantee against every spreadsheet engine; the future server must repeat validation and scoped extraction. Filters are drive/status; column selection controls both preview and download.

## Exercises

1. Request participation, approve it as officer, create/publish a drive, then apply as student. Refresh and explain why all business state disappears.
2. Schedule overlapping and adjacent interviews. Identify which candidate/interviewer conflicts are rejected.
3. Compare an assessment score below its threshold with the candidate's recruitment status. Explain why human selection remains separate.
4. Select a single report column, download CSV, compare the preview, and test a drive title that starts with `=`.

## Placement interview questions

- Why must an authenticated server check both role and drive assignment?
- How do half-open intervals allow adjacent interviews while rejecting overlap?
- How do you keep CSV rows identical to a filtered preview, and prevent formula injection?
- Why distinguish offers issued, unique recipients, and accepted placements?
- How can a transactional Spring service enforce an offer policy under concurrent acceptance?

## Limits

No backend business endpoints, identity, secure authorization or audit trail exist yet. The officer academic fixture is not fully normalized with student academics. Company profile and drive edit are read-only for now; other Phase 2D officer screens remain incomplete. This project does not claim WCAG conformance from automated tests.

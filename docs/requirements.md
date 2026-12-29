# Scope

Implemented foundation: a development status page, liveness API, restricted development documentation, database configuration, tests and CI definition. Phase 2A adds branding, semantic tokens, themes, UI primitives, a responsive shell, design showcase and student concept. Phase 2B adds a public landing page, contact and provisional legal pages, and local account form previews. The health screen is at `/status`. Phase 2C demonstrates student workflows in development; authoritative business services remain planned.

- Student: registration, login, academic submissions and verification status, resumes, skills, personal dashboard, upcoming drives, eligibility explanations, applications, rounds, interviews, notifications, announcements, offers and simulations.
- Officer: administrative dashboard, student management and CSV/Excel import, academic verification, departments, batches, companies, drives, configurable criteria, filtering, shortlists, rounds, schedules, announcements, policies, offers, analytics, exports and audit review.
- Recruiter: login, company profile, jobs and eligibility, applicants, authorized resumes, shortlists, round updates, scheduling, decisions and offers. Require explicit drive access for every candidate operation.

## Decision support acceptance criteria

Phase 2C demonstrates the student workflows below the `/student/*` development route. Applications, withdrawals, offer decisions, editable profile fields, skills and notification preferences are local state transitions. Academic checks and policy simulations are illustrative; the server-side acceptance criteria below still apply to future operational implementations.

1. Evaluate CGPA, grade 10/12 percentages, department, graduation year, active and past backlogs, placement status and institutional policy server-side. Return overall decision, passed and failed checks with readable reasons. Recheck on submission.
2. Compare current and hypothetical eligibility; list newly unlocked opportunities, remaining restrictions and required improvements. Simulated data never updates verified records.
3. Compare canonical skills deterministically. Show matches, gaps, learning topics and matched/required percentage (unavailable for zero requirements). Never label this as hiring probability. No external AI dependency.
4. Simulate acceptance under one/multiple offer rules, salary upgrade multipliers, dream/super-dream categories and post-acceptance restrictions without issuing an offer.
5. Display synthetic historical drives, company trends, departmental statistics, criteria and salary distributions until institutional data is authorized.

## Final frontend audit status

These are product requirements, **not** proof of operational backend completion. The development-only officer router renders 21 screens. Phase 2G added CSV import/mapping, officer academic correction and linked student eligibility, synthetic policy drafts/activation and audience-targeted in-memory announcements. Staff drive create/version, stage/schedule actions and filtered current-record reports have also been implemented, with focused and full regression still pending. Excel workbook ingestion and authoritative institutional report history remain unavailable. See [route inventory](frontend-route-inventory.md), [debt register](frontend-technical-debt.md), [Phase 2G checklist](plans/phase-2g-progress.md) and [Phase 2 decision](phase-2-completion-report.md). Authoritative server-side eligibility, identity and ownership remain planned for later approved backend phases.

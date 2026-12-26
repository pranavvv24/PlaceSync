# Phase 2E Recruiter Portal Plan

1. Keep recruiter routes development-only and reuse `WorkspaceFrame`.
2. Extend the shared demo provider with recruiter identity, company scope, assigned drives and notifications.
3. Expose role-scoped selectors through `useRecruiter`; never expose unrelated company applications.
4. Implement the 19 recruiter route patterns: dashboard, company, institutions, drives/create/detail/edit, applicants/detail, shortlists, pipeline, assessments, interviews, evaluations, offers, analytics, reports, notifications and settings.
5. Add command-level validation for participation, drive approval, applicant visibility, stage transitions, interviews, evaluations and offers.
6. Add cross-role tests for drive publication, applications, interviews, offers and notification synchronization.
7. Run lint, build, complete Playwright regression, responsive browser review and capture screenshots in `docs/screenshots/phase-2e/`.
8. Document architecture, limitations, learning guide and verification evidence. Stop before Phase 2F.

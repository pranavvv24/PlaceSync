# PostgreSQL design (planned)

Phase 1 reserves Flyway's history table only. No business schema has been migrated. Proposed tables use bigint identity primary keys unless a composite key is specified below. Every `_id` references its named parent; require relationships unless explicitly optional.

| Area | Tables and constraints |
|---|---|
| Identity | users (unique normalized email, password_hash), roles (unique name), user_roles (user_id, role_id composite PK) |
| Students | departments (unique code), batches (unique cohort code, graduation_year), students (unique user_id, unique roll_number, department_id, batch_id), academic_records (student_id, revision unique together; optional verifier user_id and verified_at). One current verified revision per student via partial unique index. |
| Access | companies, recruiters (unique user_id, company_id), placement_drives (company_id, deadline, status), drive_recruiters (drive_id, recruiter_id composite PK); enforce matching company when granting access |
| Jobs | job_openings (drive_id), eligibility_criteria (job_id, version unique together), criteria_departments (criteria_id, department_id composite PK), criteria_years (criteria_id, graduation_year composite PK) |
| Skills | skills (unique canonical name), student_skills (student_id, skill_id composite PK), job_required_skills (job_id, skill_id composite PK) |
| Recruitment | applications (student_id, drive_id unique together; job_id, criteria_id, academic_record_id), recruitment_rounds (drive_id, sequence unique together), application_round_results (application_id, round_id composite PK), interview_schedules (application_id, round_id, starts_at) |
| Decisions | placement_policies (unique version, effective_at, offer cap, multiplier, category rules), offers (application_id, policy_id, status, annual_amount, currency) |
| Supporting | documents (owner user_id, unique private storage key, MIME, size), announcements (author user_id), notifications (recipient user_id, optional announcement_id, read_at), audit_logs (actor user_id, action, target, occurred_at) |

Proposed assumption: one application per student per drive. Confirm before migration. Check in service for immediate feedback, enforce unique pair in SQL for concurrent requests, map conflicts to HTTP 409. Composite foreign keys should keep jobs and rounds in their drive and revisions tied to their student.

Use numeric for packages, multipliers and grades, timestamptz for instants; check nonnegative counts/amounts and valid percentages. Preserve historical policy and criteria versions. Index referencing keys and frequent filters: drive status/deadline, student department/batch, drive/application status, unread notifications by recipient and audit actor/time. Keep records referenced by decisions protected from cascading deletion.

# WorkSphere Database ERD and Migration Plan

## ERD convention

Tenant-owned entities share `organization_id`; platform entities such as `users`, `plans`, and auth-provider records do not. Membership and employee records are organization-owned.

## Core SaaS and identity

- `users`
  - `id` (UUID, Supabase Auth subject or linked Supabase subject)
  - `email`, `name`, `avatar_url`, `status`
- `organizations`
  - `id`, `name`, `slug`, `status`, `timezone`, `logo_url`
- `organization_settings`
  - one-to-one organization configuration
- `organization_members`
  - organization and user, status, joined timestamp
- `roles`
  - organization or system role
- `permissions`
  - stable permission key
- `role_permissions`
- `user_roles`
- `invitations`
- `plans`
- `subscriptions`
- `usage_records`

Key constraints:

- organization slug unique
- organization/member pair unique
- invitation email and organization pair unique while pending
- active membership cannot reference a removed user

## People

- `employees`
- `departments`
- `designations`
- `teams`
- `team_members`
- `employee_documents`
- `skills`
- `employee_skills`
- `employee_emergency_contacts`
- `onboarding_templates`
- `onboarding_tasks`
- `employee_onboarding`
- `employee_onboarding_items`

Key constraints:

- employee code unique within organization
- department name unique within organization
- team name unique within organization
- reporting manager must belong to the same organization
- one active onboarding instance per employee/template

## Operations

Attendance:

- `work_schedules`
- `work_schedule_days`
- `employee_work_schedules`
- `attendance_records`
- `attendance_events`
- `attendance_breaks`
- `attendance_adjustments`
- `leave_types`
- `leave_balances`
- `leave_requests`
- `holidays`

Constraints:

- only one open attendance session per employee
- checkout cannot precede checkin
- adjustments require a reason and actor
- leave overlap constraints for approved/pending requests where policy requires

Projects:

- `projects`
- `project_members`
- `boards`
- `board_columns`
- `tasks`
- `task_assignees`
- `task_comments`
- `task_attachments`
- `task_labels`
- `task_label_links`
- `task_dependencies`
- `task_subtasks`
- `task_activity_logs`

Constraints:

- board columns have unique organization/board positions
- task dependency cycle prevention is service-level with database checks where feasible
- project membership must be organization-compatible

Timesheets:

- `timesheets`
- `time_entries`
- `timesheet_approvals`
- `time_entry_categories`

Constraints:

- timesheet date range valid and unique per employee/period
- overlapping active timers prohibited
- employee cannot approve own timesheet

Tickets:

- `ticket_categories`
- `tickets`
- `ticket_comments`
- `ticket_attachments`
- `ticket_status_history`
- `ticket_sla_policies`
- `ticket_escalations`

## Learning and growth

- `courses`
- `course_sections`
- `lessons`
- `course_materials`
- `quizzes`
- `quiz_questions`
- `quiz_options`
- `quiz_attempts`
- `course_assignments`
- `course_enrollments`
- `lesson_progress`
- `course_certificates`
- `employee_levels`
- `level_skill_requirements`
- `employee_level_history`
- `employee_goals`
- `performance_reviews`
- `performance_review_items`
- `development_plans`

Constraints:

- employee/course pair unique
- quiz options must belong to the same quiz
- certificates unique per employee/course
- level changes retain history

## Calendar and meetings

- `calendar_events`
- `calendar_event_attendees`
- `meeting_rooms`
- `meetings`
- `meeting_participants`
- `meeting_recordings`
- `meeting_transcripts`
- `meeting_action_items`

Constraints:

- attendee belongs to the same organization
- recording has one canonical ingest state
- room identifiers unique

## Platform

- `notifications`
- `notification_preferences`
- `automation_rules`
- `automation_executions`
- `event_outbox`
- `scheduled_jobs`
- `audit_logs`

Constraints:

- event outbox delivery idempotency key unique
- automation execution stores error and retry state
- scheduled jobs have status and run history

## Cross-organization integrity

Every foreign-key relationship spanning organization-owned entities must not cross tenant boundaries. Enforce this with composite foreign keys where practical or with transactional/repository checks. RLS remains the final runtime boundary.

## Migration sequence

1. Extensions and shared functions.
2. SaaS identity and membership.
3. RBAC and subscriptions.
4. Employees and organization structure.
5. Attendance and leave.
6. Projects, boards, tasks, and tickets.
7. Timesheets.
8. LMS and growth.
9. Calendar and meetings.
10. Notifications, automation, audit, and outbox.
11. RLS policies and indexes.
12. Seed roles, permissions, plans, and development fixtures.

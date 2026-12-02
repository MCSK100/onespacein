# WorkSphere Implementation Roadmap

## Phase 0: Foundation

Create:

- monorepo and package boundaries
- React/Vite/Tailwind/shadcn baseline
- Express/TypeScript baseline
- shared Zod and TypeScript packages
- Supabase project and migration setup
- environment validation
- CI lint, typecheck, test, and migration jobs
- design tokens and responsive shell
- permission key registry
- API response, error, pagination, and audit conventions

Exit criteria:

- both applications build and run
- migrations apply cleanly
- authentication can issue and validate a test session
- RLS test harness exists
- design shell supports desktop/mobile and both themes

## Phase 1: SaaS foundation

Tickets:

- Supabase sign-up, sign-in, reset, verification
- global user and organization creation transaction
- workspace switching
- invitations and acceptance
- organization membership states
- roles and permission assignment
- organization settings
- admin, manager, and employee layouts
- onboarding checklist

Exit criteria:

- a new user creates an organization and becomes admin
- invited users join through the invitation flow
- switching organizations changes tenant context
- role and permission checks work in API and UI
- cross-organization access test passes

## Phase 2: People

Tickets:

- department, designation, and team CRUD
- employee directory and profile
- reporting hierarchy
- employee documents and emergency contacts
- skills
- onboarding templates and employee onboarding
- employee account activation

Exit criteria:

- real employee records support table/grid views
- duplicate organization employee codes are rejected
- reporting and team relationships remain within tenant
- onboarding can be completed with assignments

## Phase 3: Daily operations

Tickets:

- work schedules and attendance events
- check-in, check-out, breaks, and adjustments
- leave types, balances, requests, and approvals
- timesheets and time entry timers
- timesheet approvals
- projects and project membership
- boards, columns, tasks, dependencies, comments, attachments
- employee tasks and kanban
- ticket categories, tickets, SLA, comments, and escalation

Exit criteria:

- duplicate or invalid attendance sessions are rejected
- managers only approve scoped requests
- employees cannot approve their own timesheets
- project/task/ticket data is tenant isolated
- core workflows retain audit history

## Phase 4: Learning and growth

Tickets:

- course catalog and course builder
- sections, lessons, materials
- quizzes and attempts
- assignments and enrollments
- lesson progress and certificates
- skills and employee skill levels
- career levels and skill requirements
- goals and performance reviews
- development plans

Exit criteria:

- course assignment and completion affect real records
- duplicate enrollments are rejected
- quiz attempts and progress persist
- certificate generation is auditable
- performance approval and history rules are tested

## Phase 5: Calendar and meetings

Tickets:

- calendar event CRUD and attendee management
- recurring event handling decision
- meeting room and participant scheduling
- LiveKit token creation
- meeting join and leave telemetry
- LiveKit recording Egress
- R2 upload and signed playback
- webhook verification and dedupe
- transcripts and action items

Exit criteria:

- authorized participants can join
- unauthorized users cannot read recording URLs
- recording webhook replay is harmless
- recording files can be played and deleted

## Phase 6: Intelligence

Tickets:

- notification center and preferences
- automation rule DSL
- event outbox and scheduled jobs
- reports and tenant analytics
- AI assistant tools and confirmations
- meeting summaries
- subscription usage counters

Exit criteria:

- failed jobs retry safely
- automation execution is idempotent
- analytics use database aggregates, not fake values
- AI tools enforce organization authorization

## Phase 7: SaaS readiness

Tickets:

- plans and feature entitlements
- billing provider integration
- account lifecycle and deactivation
- backup and restore drill
- production secrets and deployment environments
- security review and penetration test
- observability, metrics, tracing, alerts
- release and rollback procedures

Exit criteria:

- production-like environment is reproducible
- billing and entitlement checks are tested
- tenant isolation suite passes
- backup restore is verified
- critical security findings are resolved

## Permission matrix

| Capability | Employee | Manager | Admin | Super Admin |
|---|---:|---:|---:|---:|
| Edit own profile | yes | yes | yes | yes |
| Read organization employees | scoped | team/all policy | all | platform control |
| Manage employees | no | no | yes | no tenant mutation |
| Approve own/requested team leave | no | scoped | yes | no |
| Approve own/requested team timesheet | no | scoped | yes | no |
| Manage projects | scoped | team/all policy | yes | no |
| Manage LMS | no | assigned learning | yes | no |
| Manage roles and permissions | no | no | yes | no |
| Manage billing | no | no | yes | platform policy |
| Read meeting recordings | participant | participant | policy | platform policy |
| Manage platform organizations | no | no | no | yes |

The exact permission keys and approval scope rules must be finalized during Phase 0.

## API and screen inventory

Phase 1 through 7 screens should follow the specification's sidebar groups, role dashboards, and module detail pages. Priority screen inventory:

- auth: sign in, sign up, reset, verify, workspace create/switch
- shell: sidebar, top navigation, organization switcher, search, notifications
- people: directory, profile, department, team, onboarding
- operations: attendance, leave, timesheets, project, board, task, ticket
- learning: catalog, editor, assignment, quiz, enrollment, certificate
- growth: skills, levels, goals, review
- collaboration: calendar, meeting lobby, room, recording library
- intelligence: automation, reports, analytics, AI assistant
- administration: settings, roles, integrations, billing

## Technical risks

| Risk | Mitigation |
|---|---|
| RLS and backend authorization drift | Generate tenant context centrally and test every tenant table |
| Cross-organization foreign keys | Composite constraints and cross-tenant repository checks |
| LiveKit/R2 event inconsistency | Idempotent outbox/webhook processing and reconciliation jobs |
| Permission complexity grows unchecked | Stable permission keys and policy-based scope checks |
| Job duplication or loss | Outbox pattern, unique delivery keys, retries, dead-letter state |
| Timezone and recurring-calendar bugs | UTC storage, timezone metadata, and dedicated calendar tests |
| Large monolith eventually hard to maintain | Preserve module boundaries and no HTTP self-calls |
| Billing integration scope creep | Start with plan/entitlement state and one provider adapter |
| Secrets exposed to browser | Startup env validation and backend-only secret use |
| Analytics false or stale data | Database aggregates and documented refresh semantics |

## Recommended planning tickets

1. Create monorepo and CI.
2. Define environment variables and startup validation.
3. Create and test initial migrations.
4. Implement Supabase auth adapter.
5. Implement organization membership middleware.
6. Implement permission key registry.
7. Create RLS test harness.
8. Create design system and application shell.
9. Build organization registration and switching.
10. Build employee and department foundations.
11. Implement attendance and leave.
12. Implement projects and kanban.
13. Implement tickets and timesheets.
14. Implement LMS.
15. Implement meetings and recording ingest.
16. Implement automation and notifications.
17. Implement billing and production hardening.

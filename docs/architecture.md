# WorkSphere Architecture Plan

## 1. Goals and boundaries

WorkSphere is a modular multi-tenant SaaS platform. The system will start as a single deployable API and worker, with modular boundaries that can be split later. It will not use microservices during initial delivery.

Core guarantees:

- Every tenant-owned database row belongs to exactly one organization.
- Supabase Auth identity is separate from global application users and organization memberships.
- The backend verifies organization membership and permissions for every protected operation.
- Supabase RLS provides a second isolation boundary for direct data access.
- Secrets remain in backend, worker, or platform environments; browser code receives only public configuration.
- External integrations are asynchronous where practical and idempotent under retries.

## 2. Repository structure

```text
worksphere/
  apps/
    web/
      src/
        app/
        modules/
        components/
        layouts/
        hooks/
        stores/
        lib/
    api/
      src/
        config/
        middleware/
        modules/
        jobs/
        integrations/
        shared/
    worker/
      src/
        jobs/
        integrations/
  packages/
    shared-types/
    validation/
    ui/
  supabase/
    migrations/
    seed.sql
    config.toml
  docs/
```

Each backend domain owns routes, controllers, services, repositories, validators, types, tests, and migrations. Frontend domains own routes, queries, mutations, components, and module-specific stores.

## 3. Runtime architecture

```text
Browser
  -> Vite React application
  -> TanStack Query
  -> Express REST API
       -> Zod validation
       -> Auth, membership, and permission middleware
       -> Domain service
       -> Supabase PostgreSQL / Realtime / Storage

API / webhooks
  -> Event outbox or scheduled job
  -> Worker
  -> Email, LiveKit, R2, AI, automation, notification integrations
```

Supabase is used for Auth, PostgreSQL, RLS, Realtime, and Storage-compatible workflows. The Express API owns protected business operations and third-party credentials.

## 4. Identity, tenancy, and authorization

### Identity model

- `auth.users.id` identifies a Supabase account.
- `users` is the global WorkSphere profile and is associated with one or many memberships.
- `organization_members` associates a user to an organization.
- `employees` is organization-specific and is not a global substitute for a user.
- A user may hold an organization role and an employee record in one or multiple organizations.

### Organization context

Every tenant request includes an organization context supplied in an authenticated header or session-derived organization selection. The server resolves the organization from membership rather than trusting a browser-only value.

Recommended enforcement chain:

1. Validate Supabase bearer token.
2. Resolve global user.
3. Resolve active organization membership.
4. Verify membership status.
5. Verify required permission.
6. Apply organization ID as a server-controlled filter.
7. Rely on RLS for direct or accidental cross-tenant access prevention.

### RBAC

Start with platform `SUPER_ADMIN` and organization roles `ADMIN`, `MANAGER`, and `EMPLOYEE`. Permissions are reusable keys, not role-name checks.

Examples:

- `people.employee.read`
- `people.employee.manage`
- `attendance.request.approve`
- `timesheet.request.approve`
- `project.manage`
- `ticket.manage`
- `learning.course.manage`
- `meeting.recording.read`
- `admin.roles.manage`
- `admin.billing.manage`

Do not encode feature entitlements in individual role logic; use a separate subscription entitlement check after authorization.

## 5. Database architecture

- PostgreSQL UUID primary keys.
- `organization_id` on every tenant-owned table.
- Foreign keys and organization-aware indexes.
- Soft deletion using `deleted_at` where auditability or referential stability is needed.
- UTC timestamps; present calendar times and user timezone separately.
- Database constraints for duplicate codes/names and invalid state transitions.
- Transactions for multi-record operations.
- RLS policies that derive tenant context from authenticated user memberships.
- Audit logs for sensitive and approval-related actions.
- Event outbox for reliable cross-domain side effects.

The canonical entity inventory and ERD are in [database-erd.md](./database-erd.md).

## 6. API architecture

Base URL: `/api/v1`

Domain prefixes:

- `/auth`
- `/organizations`
- `/employees`
- `/departments`
- `/teams`
- `/attendance`
- `/leave`
- `/timesheets`
- `/projects`
- `/boards`
- `/tasks`
- `/tickets`
- `/courses`
- `/skills`
- `/performance`
- `/calendar`
- `/meetings`
- `/notifications`
- `/automations`
- `/analytics`
- `/billing`
- `/admin`

Every endpoint uses:

- Zod request validation.
- Consistent success and error envelopes.
- Organization membership middleware.
- Permission middleware when applicable.
- Cursor or page pagination, filters, sorting, and stable default ordering.
- Idempotency keys for retry-sensitive mutations.
- Audit logs for sensitive operations.

Cross-domain operations call domain services or repositories within the API process, not HTTP self-calls.

## 7. Frontend architecture

- React and Vite with TypeScript.
- React Router for route ownership.
- TanStack Query for server state and cache invalidation.
- Zustand only for small client-only state such as active organization and UI preferences.
- React Hook Form plus Zod for forms.
- TanStack Table for operational tables.
- Shared shadcn/ui primitives and WorkSphere theme tokens.
- FullCalendar for calendar views.
- dnd-kit for kanban operations.
- Tiptap for rich text.
- LiveKit React Components for meeting rooms.

Frontend route availability follows backend permission keys. Hiding navigation is UX, not authorization.

## 8. Background jobs and eventing

Use a worker backed by `scheduled_jobs` and `event_outbox` rather than relying on API response time.

Initial job categories:

- invitation and password emails
- leave and timesheet notifications
- attendance reminders
- course assignment and certificate generation
- LiveKit meeting preparation
- meeting recording ingest and transcription
- automation rule execution
- scheduled analytics snapshots
- webhook retries
- subscription usage synchronization

Job requirements:

- stable job name and payload schema
- idempotency key or deduplication constraint
- retry counters and backoff
- dead-letter visibility
- tenant and actor context
- audit or execution status

## 9. LiveKit and R2

- Create meeting room and access tokens through the backend.
- Store LiveKit room and participant metadata in PostgreSQL.
- Verify LiveKit webhooks using LiveKit secret credentials.
- Start recording through LiveKit Egress.
- Store recording objects and metadata through R2.
- Never provide direct long-lived R2 credentials to browsers.
- Issue short-lived signed download URLs only after authorization.
- Ingest webhook events idempotently.

## 10. AI assistant

The AI assistant is a tenant-scoped tool-using service. It must:

- retrieve only authorized organization data
- pass organization and user identity into every tool call
- never receive Supabase service-role credentials
- redact sensitive fields where not required
- log tool calls and outcomes in audit records
- require explicit confirmation for mutations
- support provider configuration through environment variables

## 11. Security controls

- Supabase Auth email verification and reset flows.
- Service-role key only in server environments.
- Strict CORS and frontend origin configuration.
- CSRF protections appropriate to cookie or bearer-token setup.
- Rate limiting for authentication and write-heavy endpoints.
- Signed and size-limited file uploads.
- MIME and antivirus/scanner checks where supported.
- RLS tests for every tenant-owned table.
- Audit logs for role changes, approvals, exports, recordings, and billing changes.
- Dependency and secret scanning in CI.
- Least-privilege storage and database roles.

## 12. Testing strategy

Test at each boundary:

- Zod and domain unit tests.
- API and service integration tests.
- PostgreSQL migration tests.
- RLS isolation tests using multiple organizations and roles.
- Queue and webhook replay tests.
- LiveKit and R2 integration tests with controlled test environments.
- Frontend component and form tests.
- Playwright flows for critical end-to-end journeys.

Mandatory tenant/security tests include cross-organization access, manager scope, self-approval, recording access, duplicate attendance, audit retention, failed-job retry, and recording webhook deduplication.

## 13. Delivery sequence

0. Technical foundation and planning artifacts.
1. Authentication, organization, membership, RBAC, layouts, RLS.
2. Employees, departments, teams, onboarding.
3. Attendance, leave, timesheets, projects, kanban, tasks, tickets.
4. LMS, skills, career levels, performance.
5. Calendar, meetings, recordings, R2.
6. Notifications, automations, reports, AI.
7. Billing, entitlements, hardening, deployment.

Do not advance when tenant-isolation or data-integrity tests fail.

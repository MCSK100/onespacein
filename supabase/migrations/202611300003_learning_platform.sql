create table public.ticket_categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  unique (organization_id, name)
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  category_id uuid references public.ticket_categories(id),
  requester_employee_id uuid not null references public.employees(id),
  assignee_employee_id uuid references public.employees(id),
  title text not null,
  description text,
  status text not null default 'open',
  priority text not null default 'medium',
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ticket_comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  author_employee_id uuid references public.employees(id),
  body text not null,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  category text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position integer not null,
  unique (course_id, position)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  section_id uuid not null references public.course_sections(id) on delete cascade,
  title text not null,
  content jsonb,
  position integer not null,
  duration_minutes integer,
  unique (section_id, position)
);

create table public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  status text not null default 'assigned' check (status in ('assigned','in_progress','completed','cancelled')),
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id, course_id, employee_id)
);

create table public.lesson_progress (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  enrollment_id uuid not null references public.course_enrollments(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started',
  completed_at timestamptz,
  primary key (enrollment_id, lesson_id)
);

create table public.employee_levels (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  rank integer not null,
  description text,
  unique (organization_id, rank)
);

create table public.employee_goals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'not_started',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  reviewer_employee_id uuid references public.employees(id),
  period_start date not null,
  period_end date not null,
  status text not null default 'draft',
  check (period_end >= period_start),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  location text,
  created_by_employee_id uuid references public.employees(id),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  check (end_at >= start_at)
);

create table public.calendar_event_attendees (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid not null references public.calendar_events(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  response_status text not null default 'pending',
  primary key (event_id, employee_id)
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  event_id uuid references public.calendar_events(id),
  title text not null,
  livekit_room_name text not null unique,
  status text not null default 'scheduled',
  starts_at timestamptz not null,
  ends_at timestamptz,
  created_by_employee_id uuid references public.employees(id),
  created_at timestamptz not null default now()
);

create table public.meeting_recordings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  provider_egress_id text,
  r2_object_key text,
  status text not null default 'pending',
  duration_seconds integer,
  created_at timestamptz not null default now(),
  unique (meeting_id, provider_egress_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.automation_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  enabled boolean not null default true,
  trigger jsonb not null,
  actions jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.event_outbox (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (event_type, id)
);

create table public.scheduled_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  job_type text not null,
  payload jsonb not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  scheduled_at timestamptz not null,
  started_at timestamptz,
  completed_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_user_id uuid references public.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index organizations_slug_idx on public.organizations(slug);
create index organization_members_org_user_idx on public.organization_members(organization_id, user_id);
create index employees_org_status_idx on public.employees(organization_id, employment_status);
create index attendance_org_employee_date_idx on public.attendance_records(organization_id, employee_id, work_date);
create index tasks_org_project_status_idx on public.tasks(organization_id, project_id, status);
create index notifications_org_user_read_idx on public.notifications(organization_id, user_id, read_at);
create index event_outbox_status_available_idx on public.event_outbox(status, available_at);

-- Persisted workspace chat: channels seeded perorganization by the API,
-- direct rooms restricted to chat_room_members.

create table public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  type text not null default 'channel' check (type in ('channel', 'direct')),
  description text,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table public.chat_room_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_user_id uuid not null references public.users(id) on delete cascade,
  sender_name text not null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index chat_rooms_org_idx on public.chat_rooms(organization_id, created_at);
create index chat_messages_room_created_idx on public.chat_messages(room_id, created_at);
create index chat_room_members_user_idx on public.chat_room_members(user_id);

alter table public.chat_rooms enable row level security;
alter table public.chat_room_members enable row level security;
alter table public.chat_messages enable row level security;

create policy "organization tenant isolation" on public.chat_rooms
  for all
  using (public.is_organization_member(organization_id))
  with check (public.is_organization_member(organization_id));

create policy "organization tenant isolation" on public.chat_room_members
  for all
  using (public.is_organization_member(organization_id))
  with check (public.is_organization_member(organization_id));

create policy "organization tenant isolation" on public.chat_messages
  for all
  using (public.is_organization_member(organization_id))
  with check (public.is_organization_member(organization_id));

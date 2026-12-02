create or replace function public.is_organization_admin(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_organization_member(target_organization_id)
    and exists (
      select 1
      from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.organization_id = target_organization_id
        and ur.user_id = auth.uid()
        and r.key = 'ADMIN'
    );
$$;

revoke all on function public.is_organization_admin(uuid) from public;
grant execute on function public.is_organization_admin(uuid) to authenticated;

alter table public.organization_members enable row level security;
drop policy if exists "organization tenant isolation" on public.organization_members;
drop policy if exists "organization members read memberships" on public.organization_members;
drop policy if exists "organization admins manage memberships" on public.organization_members;
create policy "organization members read memberships"
on public.organization_members for select
using (public.is_organization_member(organization_id));
create policy "organization admins manage memberships"
on public.organization_members for all
using (public.is_organization_admin(organization_id))
with check (public.is_organization_admin(organization_id));

alter table public.roles enable row level security;
drop policy if exists "organization tenant isolation" on public.roles;
drop policy if exists "organization members read roles" on public.roles;
drop policy if exists "organization admins manage roles" on public.roles;
create policy "organization members read roles"
on public.roles for select
using (public.is_organization_member(organization_id));
create policy "organization admins manage roles"
on public.roles for all
using (public.is_organization_admin(organization_id))
with check (public.is_organization_admin(organization_id));

alter table public.user_roles enable row level security;
drop policy if exists "organization tenant isolation" on public.user_roles;
drop policy if exists "organization members read role assignments" on public.user_roles;
drop policy if exists "organization admins manage role assignments" on public.user_roles;
create policy "organization members read role assignments"
on public.user_roles for select
using (public.is_organization_member(organization_id));
create policy "organization admins manage role assignments"
on public.user_roles for all
using (public.is_organization_admin(organization_id))
with check (public.is_organization_admin(organization_id));

alter table public.invitations enable row level security;
drop policy if exists "organization tenant isolation" on public.invitations;
drop policy if exists "organization admins manage invitations" on public.invitations;
create policy "organization admins manage invitations"
on public.invitations for all
using (public.is_organization_admin(organization_id))
with check (public.is_organization_admin(organization_id));

alter table public.role_permissions enable row level security;
drop policy if exists "members read role permissions" on public.role_permissions;
drop policy if exists "admins manage role permissions" on public.role_permissions;
create policy "members read role permissions"
on public.role_permissions for select
using (
  exists (
    select 1
    from public.roles r
    where r.id = role_permissions.role_id
      and public.is_organization_member(r.organization_id)
  )
);
create policy "admins manage role permissions"
on public.role_permissions for all
using (
  exists (
    select 1
    from public.roles r
    where r.id = role_permissions.role_id
      and public.is_organization_admin(r.organization_id)
  )
)
with check (
  exists (
    select 1
    from public.roles r
    where r.id = role_permissions.role_id
      and public.is_organization_admin(r.organization_id)
  )
);

alter table public.permissions enable row level security;
drop policy if exists "authenticated users read permissions" on public.permissions;
create policy "authenticated users read permissions"
on public.permissions for select
to authenticated
using (true);

drop policy if exists "organization tenant isolation" on public.organization_settings;
drop policy if exists "organization members read company settings" on public.organization_settings;
drop policy if exists "organization admins manage company settings" on public.organization_settings;

create policy "organization members read company settings"
on public.organization_settings for select
using (public.is_organization_member(organization_id));

create policy "organization admins manage company settings"
on public.organization_settings for all
using (public.is_organization_admin(organization_id))
with check (public.is_organization_admin(organization_id));

update public.organization_settings
set settings = '{
  "version": 1,
  "plan": "starter",
  "products": {
    "people": true,
    "operations": true,
    "learning": false,
    "collaboration": false,
    "growth": false,
    "insights": false
  },
  "policies": {
    "annualLeaveDays": 20,
    "workWeek": ["mon", "tue", "wed", "thu", "fri"],
    "requireManagerApproval": true,
    "attendanceCheckIn": true
  }
}'::jsonb
where settings = '{}'::jsonb;

drop function if exists public.register_organization(text, text);

create function public.register_organization(
  p_name text,
  p_slug text,
  p_settings jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_org_id uuid;
  v_admin_role_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_name is null or char_length(trim(p_name)) not between 2 and 100 then
    raise exception 'Invalid organization name';
  end if;

  if p_slug is null or lower(trim(p_slug)) !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(trim(p_slug)) > 80 then
    raise exception 'Invalid organization slug';
  end if;

  if p_settings is null or jsonb_typeof(p_settings) <> 'object' or pg_column_size(p_settings) > 20000 then
    raise exception 'Invalid organization settings';
  end if;

  insert into public.users as existing_user (id, email, name)
  select
    v_user_id,
    coalesce(u.email, ''),
    nullif(trim(u.raw_user_meta_data ->> 'full_name'), '')
  from auth.users u
  where u.id = v_user_id
  on conflict (id) do update
    set email = excluded.email,
        name = coalesce(existing_user.name, excluded.name);

  insert into public.organizations (name, slug)
  values (trim(p_name), lower(trim(p_slug)))
  returning id into v_org_id;

  insert into public.organization_settings (organization_id, settings)
  values (v_org_id, p_settings);

  insert into public.organization_members (organization_id, user_id, status, joined_at)
  values (v_org_id, v_user_id, 'active', now());

  insert into public.roles (organization_id, key, name)
  values (v_org_id, 'ADMIN', 'Admin');

  insert into public.roles (organization_id, key, name)
  values
    (v_org_id, 'MANAGER', 'Manager'),
    (v_org_id, 'EMPLOYEE', 'Employee');

  select id into v_admin_role_id
  from public.roles
  where organization_id = v_org_id and key = 'ADMIN';

  insert into public.user_roles (organization_id, user_id, role_id)
  values (v_org_id, v_user_id, v_admin_role_id);

  insert into public.audit_logs (organization_id, actor_user_id, action, entity_type, entity_id)
  values (v_org_id, v_user_id, 'organization.created', 'organization', v_org_id);

  return v_org_id;
end;
$$;

revoke all on function public.register_organization(text, text, jsonb) from public;
grant execute on function public.register_organization(text, text, jsonb) to authenticated;

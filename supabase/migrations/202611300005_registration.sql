create or replace function public.register_organization(
  p_name text,
  p_slug text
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

  if exists (select 1 from public.organizations where slug = lower(trim(p_slug))) then
    raise exception 'Organization slug already exists';
  end if;

  insert into public.users (id, email)
  select v_user_id, coalesce(u.email, '')
  from auth.users u
  where u.id = v_user_id
  on conflict (id) do update set email = excluded.email;

  insert into public.organizations (name, slug)
  values (trim(p_name), lower(trim(p_slug)))
  returning id into v_org_id;

  insert into public.organization_settings (organization_id)
  values (v_org_id);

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

revoke all on function public.register_organization(text, text) from public;
grant execute on function public.register_organization(text, text) to authenticated;

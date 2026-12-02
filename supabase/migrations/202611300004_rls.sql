create or replace function public.is_organization_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = auth.uid()
      and status = 'active'
      and deleted_at is null
  );
$$;

alter table public.users enable row level security;

create policy "users read own profile"
on public.users for select
using (id = auth.uid());

create policy "users update own profile"
on public.users for update
using (id = auth.uid())
with check (id = auth.uid());

alter table public.organizations enable row level security;

create policy "members read organizations"
on public.organizations for select
using (public.is_organization_member(id));

do $$
declare
  table_name text;
begin
  for table_name in
    select c.table_name
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.column_name = 'organization_id'
      and c.table_name not in ('organizations')
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy "organization tenant isolation" on public.%I for all using (public.is_organization_member(organization_id)) with check (public.is_organization_member(organization_id))',
      table_name
    );
  end loop;
end $$;

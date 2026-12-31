create table public.plan_launch_requests (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan text not null check (plan in ('prepa','prepa_ai')),
  created_at timestamptz not null default now(),
  primary key (user_id, plan)
);
alter table public.plan_launch_requests enable row level security;
revoke all on public.plan_launch_requests from public, anon, authenticated;
grant select, delete, insert (plan) on public.plan_launch_requests to authenticated;
create policy own_launch_requests on public.plan_launch_requests
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Only a trusted billing service can record a verified subscription period.
create table public.plan_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null check (plan in ('prepa','prepa_ai')),
  provider text not null check (length(trim(provider)) > 0),
  provider_subscription_id text not null check (length(trim(provider_subscription_id)) > 0),
  starts_at timestamptz not null,
  paid_until timestamptz not null,
  auto_renew boolean not null default false,
  revoked_at timestamptz,
  unique (provider, provider_subscription_id),
  check (paid_until > starts_at)
);
alter table public.plan_subscriptions enable row level security;
revoke all on public.plan_subscriptions from public, anon, authenticated;
grant select (user_id, plan, paid_until, auto_renew) on public.plan_subscriptions to authenticated;
create policy own_current_subscription on public.plan_subscriptions
  for select to authenticated using (
    (select auth.uid()) = user_id and revoked_at is null
    and starts_at <= now() and paid_until > now()
  );
grant all on public.plan_subscriptions, public.plan_launch_requests to service_role;

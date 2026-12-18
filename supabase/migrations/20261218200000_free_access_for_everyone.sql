-- Prepago is free: every account opens without an activation code.
-- 1. New accounts start with unlimited access (status 'active', no end date).
-- 2. Existing accounts that are locked out today get the same free access.
-- 3. claim_free_access() lets a signed-in student reopen free access when it has lapsed
--    (for example an old promo that ends). An account an admin set to 'cancelled' stays closed.
-- AI+ is untouched: the AI tutor still needs subscription_plan 'ai_plus'.

alter table public.profiles
  alter column subscription_status set default 'active',
  alter column subscription_ends_at set default null;

update public.profiles set
  subscription_status = 'active',
  subscription_ends_at = null,
  subscription_plan = 'standard'
where subscription_status <> 'cancelled'
  and subscription_plan <> 'ai_plus'
  and not (
    (subscription_status = 'active' and subscription_ends_at is null)
  );

create or replace function private.claim_free_access_core()
returns boolean language plpgsql security definer set search_path = '' as $$
declare p public.profiles%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found or p.subscription_status = 'cancelled' then return false; end if;
  if (p.subscription_status = 'active' and (p.subscription_ends_at is null or p.subscription_ends_at > now()))
     or (p.subscription_status = 'promo' and p.subscription_ends_at > now())
     or (p.subscription_status = 'trial' and p.trial_ends_at > now()) then
    return true;
  end if;
  update public.profiles set subscription_status = 'active', subscription_ends_at = null, subscription_plan = 'standard'
  where id = p.id;
  return true;
end $$;
revoke all on function private.claim_free_access_core() from public, anon, authenticated;
grant execute on function private.claim_free_access_core() to authenticated;

create or replace function public.claim_free_access()
returns boolean language sql security invoker set search_path = '' as $$ select private.claim_free_access_core(); $$;
revoke all on function public.claim_free_access() from public, anon;
grant execute on function public.claim_free_access() to authenticated;

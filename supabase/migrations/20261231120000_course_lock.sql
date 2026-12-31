-- Paid courses: private files, opened by the current row in plan_subscriptions.
-- The first chapter of each year stays a public file of the site and is never stored here.

-- True for a current Prépa or Prépa + IA subscription, a current AI+ account, or an admin.
create or replace function private.has_course_access() returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and (
  exists(select 1 from public.plan_subscriptions s where s.user_id=auth.uid()
   and s.revoked_at is null and s.starts_at<=now() and s.paid_until>now())
  or exists(select 1 from public.user_roles r where r.user_id=auth.uid() and r.role='admin')
  or exists(select 1 from public.profiles p where p.id=auth.uid() and p.subscription_plan='ai_plus' and case p.subscription_status
   when 'active' then p.subscription_ends_at is null or p.subscription_ends_at>now()
   when 'promo' then p.subscription_ends_at>now()
   when 'trial' then p.trial_ends_at>now() end));
$$;
revoke all on function private.has_course_access() from public,anon,authenticated;
grant execute on function private.has_course_access() to authenticated;

-- No write policy: only tools/lock_courses.py, with the service key, puts files here.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('courses','courses',false,10485760,array['text/html','application/pdf']) on conflict (id) do nothing;
create policy course_read on storage.objects for select to authenticated
 using(bucket_id='courses' and (select private.has_course_access()));

-- course_pass_ends_at is the end of the subscription that is running now, or null.
create or replace function private.admin_dashboard_core() returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') then
  raise exception 'Administrateur requis.' using errcode='42501'; end if;
 return jsonb_build_object(
 'accounts',coalesce((select jsonb_agg(to_jsonb(a)) from (
  select p.id,p.email,p.full_name,p.filiere,p.created_at,p.subscription_status,
   p.subscription_plan,p.subscription_ends_at,p.trial_ends_at,s.paid_until as course_pass_ends_at,r.role,
   u.email_confirmed_at is not null as email_verified,u.last_sign_in_at
  from public.profiles p join public.user_roles r on r.user_id=p.id
  join auth.users u on u.id=p.id
  left join public.plan_subscriptions s on s.user_id=p.id and s.revoked_at is null and s.paid_until>now()
  order by p.created_at desc limit 1000
 ) a),'[]'::jsonb),
 'activity',coalesce((select jsonb_agg(to_jsonb(a)) from (
  select h.id,h.target_id,p.full_name,h.previous_access,h.new_access,h.reason,h.created_at
  from private.admin_access_audit h left join public.profiles p on p.id=h.target_id
  order by h.created_at desc limit 50
 ) a),'[]'::jsonb));
end $$;

-- An admin records a bank transfer. new_end null stops the access. expected_end is what the admin saw,
-- so two admins cannot overwrite each other. A subscription from another provider is left alone.
create or replace function private.admin_set_course_pass_core(target_user uuid,new_end timestamptz,
 change_reason text,expected_end timestamptz) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.plan_subscriptions%rowtype; seen timestamptz; after_value jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') then
  raise exception 'Administrateur requis.' using errcode='42501';end if;
 if change_reason is null or length(btrim(change_reason)) not between 3 and 250 or
    (new_end is not null and (new_end<=now() or new_end>now()+interval '2 years')) then
  raise exception 'Vérifiez la date et le motif.' using errcode='22023';end if;
 perform 1 from public.profiles where id=target_user for update;
 if not found or exists(select 1 from public.user_roles where user_id=target_user and role='admin') then
  raise exception 'Choisissez un compte étudiant.' using errcode='22023';end if;
 select * into s from public.plan_subscriptions where user_id=target_user for update;
 if s.revoked_at is null and s.paid_until>now() then
  seen=s.paid_until;
  if s.provider<>'virement' then
   raise exception 'Cet abonnement ne vient pas d’un virement.' using errcode='22023';end if;
 end if;
 if seen is distinct from expected_end then
  raise exception 'Ce compte a changé. Actualisez avant de réessayer.' using errcode='40001';end if;
 if new_end is null then
  update public.plan_subscriptions set revoked_at=now() where user_id=target_user;
 else
  insert into public.plan_subscriptions(user_id,plan,provider,provider_subscription_id,starts_at,paid_until)
  values(target_user,'prepa','virement',target_user::text,now(),new_end)
  on conflict (user_id) do update set plan='prepa',provider='virement',provider_subscription_id=excluded.provider_subscription_id,
   starts_at=case when seen is null then excluded.starts_at else plan_subscriptions.starts_at end,
   paid_until=excluded.paid_until,auto_renew=false,revoked_at=null;
 end if;
 after_value=jsonb_build_object('course_pass_ends_at',new_end);
 insert into private.admin_access_audit(actor_id,target_id,previous_access,new_access,reason)
 values(auth.uid(),target_user,jsonb_build_object('course_pass_ends_at',seen),after_value,btrim(change_reason));
 return after_value;
end $$;

create or replace function public.admin_set_course_pass(target_user uuid,new_end timestamptz,
 change_reason text,expected_end timestamptz) returns jsonb
language sql security invoker set search_path='' as $$
 select private.admin_set_course_pass_core(target_user,new_end,change_reason,expected_end); $$;

revoke all on function private.admin_set_course_pass_core(uuid,timestamptz,text,timestamptz),
 public.admin_set_course_pass(uuid,timestamptz,text,timestamptz) from public,anon,authenticated;
grant execute on function private.admin_set_course_pass_core(uuid,timestamptz,text,timestamptz),
 public.admin_set_course_pass(uuid,timestamptz,text,timestamptz) to authenticated;

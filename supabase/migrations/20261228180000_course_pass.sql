-- Course pass: one payment opens the courses until the end of the school year.
-- It is separate from subscription_plan, so a student can hold the pass, AI+, both or neither.
-- Students can read their own value (table SELECT grant + RLS) but never write it: UPDATE is
-- granted column by column and this column is not in the list.

alter table public.profiles add column if not exists course_pass_ends_at timestamptz;

create or replace function private.admin_dashboard_core() returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') then
  raise exception 'Administrateur requis.' using errcode='42501'; end if;
 return jsonb_build_object(
 'accounts',coalesce((select jsonb_agg(to_jsonb(a)) from (
  select p.id,p.email,p.full_name,p.filiere,p.created_at,p.subscription_status,
   p.subscription_plan,p.subscription_ends_at,p.trial_ends_at,p.course_pass_ends_at,r.role,
   u.email_confirmed_at is not null as email_verified,u.last_sign_in_at
  from public.profiles p join public.user_roles r on r.user_id=p.id
  join auth.users u on u.id=p.id order by p.created_at desc limit 1000
 ) a),'[]'::jsonb),
 'activity',coalesce((select jsonb_agg(to_jsonb(a)) from (
  select h.id,h.target_id,p.full_name,h.previous_access,h.new_access,h.reason,h.created_at
  from private.admin_access_audit h left join public.profiles p on p.id=h.target_id
  order by h.created_at desc limit 50
 ) a),'[]'::jsonb));
end $$;

-- new_end null removes the pass. expected_end is what the admin saw, so two admins cannot overwrite each other.
create or replace function private.admin_set_course_pass_core(target_user uuid,new_end timestamptz,
 change_reason text,expected_end timestamptz) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles%rowtype; after_value jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') then
  raise exception 'Administrateur requis.' using errcode='42501';end if;
 if change_reason is null or length(btrim(change_reason)) not between 3 and 250 or
    (new_end is not null and (new_end<=now() or new_end>now()+interval '2 years')) then
  raise exception 'Vérifiez la date et le motif.' using errcode='22023';end if;
 select * into p from public.profiles where id=target_user for update;
 if not found or exists(select 1 from public.user_roles where user_id=target_user and role='admin') then
  raise exception 'Choisissez un compte étudiant.' using errcode='22023';end if;
 if p.course_pass_ends_at is distinct from expected_end then
  raise exception 'Ce compte a changé. Actualisez avant de réessayer.' using errcode='40001';end if;
 update public.profiles set course_pass_ends_at=new_end where id=target_user;
 after_value=jsonb_build_object('course_pass_ends_at',new_end);
 insert into private.admin_access_audit(actor_id,target_id,previous_access,new_access,reason)
 values(auth.uid(),target_user,jsonb_build_object('course_pass_ends_at',p.course_pass_ends_at),after_value,btrim(change_reason));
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

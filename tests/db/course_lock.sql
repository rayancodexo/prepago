-- Checks the course_lock migration on an empty local Postgres (never on the real database):
--   createdb lock && psql -v ON_ERROR_STOP=1 -d lock -f tests/db/course_lock.sql
-- The first part stands in for what Supabase and the older migrations already provide.
create role anon; create role authenticated; create role service_role;
create schema auth; create schema storage; create schema private;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
create table auth.users(id uuid primary key, email_confirmed_at timestamptz, last_sign_in_at timestamptz);
create table public.profiles(id uuid primary key, email text, full_name text, filiere text, created_at timestamptz default now(),
 subscription_status text default 'inactive', subscription_plan text default 'standard', subscription_ends_at timestamptz, trial_ends_at timestamptz);
create table public.user_roles(user_id uuid primary key, role text);
create table private.admin_access_audit(id bigserial, actor_id uuid, target_id uuid, previous_access jsonb, new_access jsonb, reason text, created_at timestamptz default now());
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage,private,public to anon,authenticated;
grant select,insert,update,delete on storage.objects to anon,authenticated;
set check_function_bodies=off;
\ir ../../supabase/migrations/20261230181550_prepago_plan_launch_and_subscription_access.sql
create function public.admin_dashboard() returns jsonb language sql as $$ select private.admin_dashboard_core() $$;
\ir ../../supabase/migrations/20261231120000_course_lock.sql

-- 1 free, 2 paying, 3 expired, 4 admin, 5 AI+, 6 card subscription, 7 revoked, 8 not started, 9 AI+ ended
insert into auth.users select ('00000000-0000-4000-8000-00000000000'||n)::uuid from generate_series(1,9) n;
insert into public.profiles(id) select id from auth.users;
insert into public.user_roles select id, case when id::text like '%4' then 'admin' else 'student' end from auth.users;
update public.profiles set subscription_plan='ai_plus',subscription_status='active' where id::text like '%5';
update public.profiles set subscription_plan='ai_plus',subscription_status='active',subscription_ends_at=now()-interval '1 day' where id::text like '%9';
insert into public.plan_subscriptions(user_id,plan,provider,provider_subscription_id,starts_at,paid_until,revoked_at) values
 ('00000000-0000-4000-8000-000000000003','prepa','virement','3',now()-interval '40 days',now()-interval '1 day',null),
 ('00000000-0000-4000-8000-000000000006','prepa','carte','6',now(),now()+interval '9 days',null),
 ('00000000-0000-4000-8000-000000000007','prepa','virement','7',now()-interval '2 days',now()+interval '9 days',now()),
 ('00000000-0000-4000-8000-000000000008','prepa','virement','8',now()+interval '2 days',now()+interval '9 days',null);
insert into storage.objects values('courses','maths/paid.html'),('cnc-documents','other.pdf');

create function pg_temp.sees(n int) returns int language plpgsql as $$ declare c int; begin
 perform set_config('test.uid','00000000-0000-4000-8000-00000000000'||n,true); set local role authenticated;
 select count(*) into c from storage.objects; reset role; return c; end $$;
create function pg_temp.pass(actor int,target int,ends timestamptz,seen timestamptz) returns text language plpgsql as $$ begin
 perform set_config('test.uid','00000000-0000-4000-8000-00000000000'||actor,true); set local role authenticated;
 perform public.admin_set_course_pass(('00000000-0000-4000-8000-00000000000'||target)::uuid,ends,'100 DH reçus',seen); reset role; return 'ok';
 exception when others then reset role; return sqlstate; end $$;
do $$ declare e1 timestamptz=now()+interval '30 days'; e2 timestamptz=now()+interval '60 days'; n int; begin
 assert pg_temp.sees(2)=0,'nobody reads before paying';
 assert pg_temp.pass(1,2,e1,null)='42501','a student cannot give a pass';
 assert pg_temp.pass(4,2,e1,null)='ok','the admin gives the pass';
 assert pg_temp.sees(2)=1,'the paying student reads courses, and only courses';
 assert pg_temp.pass(4,2,e2,null)='40001','a stale screen is refused';
 assert pg_temp.pass(4,2,e2,e1)='ok','renewal';
 assert (select paid_until from public.plan_subscriptions where user_id::text like '%2')=e2,'renewed date';
 assert array[pg_temp.sees(1),pg_temp.sees(3),pg_temp.sees(4),pg_temp.sees(5),pg_temp.sees(6),pg_temp.sees(7),pg_temp.sees(8),pg_temp.sees(9)]=array[0,0,1,1,1,0,0,0],'who reads';
 assert pg_temp.pass(4,3,e1,null)='ok' and pg_temp.sees(3)=1,'an expired student comes back';
 assert pg_temp.pass(4,6,e1,(select paid_until from public.plan_subscriptions where user_id::text like '%6'))='22023','a card subscription is left alone';
 assert pg_temp.pass(4,4,e1,null)='22023','not on an admin';
 assert pg_temp.pass(4,2,now()-interval '1 day',e2)='22023','no date in the past';
 perform set_config('test.uid','00000000-0000-4000-8000-000000000004',true);
 assert (select count(*) from jsonb_array_elements(public.admin_dashboard()->'accounts') a where a->>'course_pass_ends_at' is not null)=4,'the dashboard shows current passes';
 assert pg_temp.pass(4,2,null,e2)='ok' and pg_temp.sees(2)=0,'removing it closes the courses';
 assert (select count(*) from private.admin_access_audit)=4,'every change is written down';
 set local role anon; select count(*) into n from storage.objects; reset role; assert n=0,'a visitor reads nothing';
 set local role authenticated; perform set_config('test.uid','00000000-0000-4000-8000-000000000001',true);
 begin insert into storage.objects values('courses','x'); assert false,'a student cannot upload'; exception when insufficient_privilege then null; end;
 begin insert into public.plan_subscriptions values(auth.uid(),'prepa','virement','x',now(),e1); assert false,'a student cannot subscribe alone'; exception when insufficient_privilege then null; end;
 reset role;
end $$;
\echo course_lock: all database checks passed

-- Run in the Supabase SQL editor. No student data is returned.
begin;
do $$
begin
 if exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname in ('public','private') and left(p.proname,6)='admin_'
 and has_function_privilege('anon',p.oid,'execute')) then
 raise exception 'Anonymous admin execution grant'; end if;
 if exists (select 1 from pg_class where oid in ('public.user_roles'::regclass,'private.admin_access_audit'::regclass)
 and (not relrowsecurity or has_table_privilege('authenticated',oid,'insert,update,delete,truncate')
 or has_any_column_privilege('authenticated',oid,'insert,update')
 or has_table_privilege('anon',oid,'select,insert,update,delete'))) then
 raise exception 'Unexpected role or audit table privileges'; end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claims',json_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true) is not null as synthetic_session;
do $$
begin
 if auth.uid() is null then raise exception 'Missing test identity'; end if;
 begin
  perform public.admin_dashboard();
  raise exception 'Unexpected dashboard access for non-admin';
 exception when insufficient_privilege then null;
 end;
end $$;
select 'passed' as admin_access_checks;
rollback;

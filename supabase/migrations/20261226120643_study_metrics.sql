-- First intentional interaction per area/day. No page URLs, titles or payloads.
create table public.section_days (
  day date not null,
  student uuid not null references auth.users(id) on delete cascade,
  area text not null,
  hour smallint not null check (hour between 0 and 23),
  primary key(day,student,area)
);
alter table public.section_days enable row level security;
revoke all on public.section_days from public, anon, authenticated;

create function public.touch_section(area_key text) returns void
language plpgsql security definer set search_path='' as $$
declare t timestamp := now() at time zone 'Africa/Casablanca';
begin
  if auth.uid() is null or public.cnc_is_admin() or area_key is null or
     area_key not in ('overview','subjects','tasks','calendar','focus','cnc','epreuve','colle','tipe','ranking','ai','progress') then return; end if;
  insert into public.section_days values(t::date,auth.uid(),area_key,extract(hour from t))
  on conflict do nothing;
  if found then delete from public.section_days where day < t::date - 89; end if;
end $$;
revoke all on function public.touch_section(text) from public, anon;
grant execute on function public.touch_section(text) to authenticated;

create function public.study_metrics(date_from date default null,date_to date default null)
returns jsonb language plpgsql stable security definer set search_path='' set timezone='Africa/Casablanca' as $$
declare
  b date := coalesce(date_to,current_date);
  a date;
  result jsonb;
begin
  if not public.cnc_is_admin() then raise insufficient_privilege; end if;
  select coalesce(date_from,min(created_at::date),b) into a from public.profiles;
  if a < date '2026-01-01' or b > current_date or a>b or not isfinite(b) then raise exception 'invalid_range'; end if;
  with students as materialized (
    select id,created_at::date joined, filiere,prepa from public.profiles p
    where not exists(select from public.user_roles r where r.user_id=p.id and role='admin')
  ), events as materialized (
    select user_id id, ended_at::date d,extract(hour from ended_at)::int h,'work' typ,duration_seconds seconds,
      case when subject_name in ('Mathématiques','Physique','Chimie','Sciences industrielles','Informatique','Anglais','Français','Économie','Management','Philosophie') then subject_name else 'Autres ou non précisé' end subject
    from public.study_sessions where deleted_at is null and kind='work' and status='completed' and ended_at is not null
    union all select user_id,created_at::date,extract(hour from created_at),'exam',0,null from public.exam_attempts
    union all select user_id,created_at::date,extract(hour from created_at),'colle',0,null from public.colle_attempts
    union all select user_id,case when c->>'completedAt' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and pg_input_is_valid(c->>'completedAt','date') then (c->>'completedAt')::date end,null,'chapter',0,null
    from public.student_app_state s
    cross join lateral jsonb_array_elements(case when jsonb_typeof(data->'subjects')='array' then data->'subjects' end) t
    cross join lateral jsonb_array_elements(case when jsonb_typeof(t->'chapters')='array' then t->'chapters' end) c
    where c->>'done'='true'
  ), activity as materialized (
    select * from events join students using(id) where d between joined and b
  ), days as materialized (select distinct id,d from activity),
  periods as (select a lo,b hi,0 idx union all select a-(b-a+1),a-1,1),
  kpi as (
    select idx,lo,hi,
      (select count(*) from students where joined<=hi) total,
      (select count(*) from students where joined between lo and hi) registrations,
      (select count(*) from students where joined=hi) today,
      (select count(*) from students where joined between hi-6 and hi) week,
      (select count(distinct id) from days where d=hi) dau,
      (select count(distinct id) from days where d between hi-6 and hi) wau,
      (select count(distinct id) from days where d between hi-29 and hi) mau,
      count(distinct id) active,count(distinct id) filter(where joined>=lo) activated,
      count(distinct id) filter(where joined<lo) existing,
      count(*) filter(where typ='work') sessions,
      round(sum(seconds)::numeric/60/nullif(count(distinct id) filter(where typ='work'),0),1) minutes,
      count(*) filter(where typ='chapter') chapters,count(*) filter(where typ='exam') exams,
      (select round(100.0*count(*) filter(where exists(select from days where id=s.id and d=s.joined+7))/nullif(count(*),0),1)
       from students s where joined between lo and hi-7) retained
    from periods left join activity on d between lo and hi group by idx,lo,hi
  ), daily as (
    select day, (select count(*) from students where joined=day) registrations,
      count(distinct id) dau, (select count(distinct id) from days where d between day-6 and day) wau,
      (select count(distinct id) from days where d between day-29 and day) mau,
      count(*) filter(where typ='work') sessions,round(coalesce(sum(seconds)::numeric,0)/60,1) minutes,
      count(*) filter(where typ='chapter') chapters,count(*) filter(where typ='exam') exams
    from (select a+generate_series(0,b-a) as day) calendar left join activity on d=day group by day
  ), cohorts as (
    select to_char(joined,'YYYY-MM') as month,n,count(*) eligible,count(h.id) returned
    from students s cross join (values(1),(7),(30)) offsets(n)
    left join days h on h.id=s.id and h.d=joined+n
    where joined between a and b-n group by 1,2
  ), features as (
    select area,day,count(*) users from public.section_days join students on student=id
    where day between greatest(a,current_date-89) and b group by area,day
  )
  select jsonb_build_object(
    'periods',(select jsonb_agg(kpi order by idx) from kpi),
    'days',(select jsonb_agg(daily order by day) from daily),
    'cohorts',(select jsonb_agg(cohorts order by month,n) from cohorts),
    'subjects',(select jsonb_object_agg(subject,n) from (select subject,count(*) n from activity where d>=a and typ='work' group by subject) x),
    'tracks',(select jsonb_object_agg(label,n) from (select coalesce(filiere,'Non précisé') label,count(*) n from students where joined<=b group by 1)x),
    'schools',(select jsonb_object_agg(prepa,n) from (select prepa,count(*) n from students where joined<=b and nullif(prepa,'') is not null group by 1 having count(*)>=5)x),
    'heat',(select jsonb_agg(x) from (select extract(isodow from d) weekday,h,count(*) n from activity where d>=a and h is not null group by 1,2)x),
    'features',(select jsonb_agg(features order by day) from features),
    'adoption',(select jsonb_object_agg(area,n) from (select area,count(distinct student) n from public.section_days join students on student=id where day between greatest(a,current_date-89) and b group by area)x),
    'health',(select jsonb_build_object('papers',count(*) filter(where coalesce(nullif(subject_path,''),nullif(subject_url,'')) is null),'solutions',count(*) filter(where coalesce(nullif(correction_path,''),nullif(correction_url,'')) is null)) from public.cnc_exams where published and not archived),
    'diagnostics',(select jsonb_build_object('errors',count(*),'sync',count(*) filter(where title like '%sync%')) from public.support_reports where kind='technical' and created_at::date between a and b)
  ) into result;
  return result;
end $$;
revoke all on function public.study_metrics(date,date) from public, anon;
grant execute on function public.study_metrics(date,date) to authenticated;

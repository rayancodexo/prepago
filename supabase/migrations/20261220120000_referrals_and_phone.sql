-- Referral codes and an optional phone number.
-- 1. profiles.phone: optional, digits with an optional leading +, set at sign-up or in Mon compte.
-- 2. profiles.referral_code: every student gets a short code to share (prepago.site/?ref=CODE).
-- 3. profiles.referred_by: who invited this student. Set once, at sign-up (account metadata "ref")
--    or by claim_referral() for Google sign-ups, within 7 days of creating the account.
-- 4. my_referral_count(): how many students joined with my code.

alter table public.profiles add column if not exists phone text;
alter table public.profiles drop constraint if exists profiles_phone_check;
alter table public.profiles add constraint profiles_phone_check
  check (phone is null or phone ~ '^\+?[0-9]{8,15}$');

create or replace function private.new_referral_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  candidate text;
begin
  loop
    candidate := '';
    for i in 1..6 loop
      candidate := candidate || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where referral_code = candidate);
  end loop;
  return candidate;
end $$;
revoke all on function private.new_referral_code() from public, anon, authenticated;

alter table public.profiles add column if not exists referral_code text;
update public.profiles set referral_code = private.new_referral_code() where referral_code is null;
alter table public.profiles alter column referral_code set default private.new_referral_code();
alter table public.profiles alter column referral_code set not null;
create unique index if not exists profiles_referral_code_key on public.profiles(referral_code);

alter table public.profiles add column if not exists referred_by uuid references public.profiles(id) on delete set null;
alter table public.profiles drop constraint if exists profiles_referred_by_not_self;
alter table public.profiles add constraint profiles_referred_by_not_self check (referred_by is null or referred_by <> id);
create index if not exists profiles_referred_by_idx on public.profiles(referred_by);

-- Students may edit their own name, filière, prépa and phone. Never the referral columns.
revoke update on public.profiles from authenticated;
grant update(full_name, filiere, prepa, phone) on public.profiles to authenticated;

-- Sign-up keeps the prépa, phone and referral code sent in the account metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
declare selected_track text; selected_prepa text; selected_phone text; inviter uuid;
begin
 selected_track:=upper(trim(new.raw_user_meta_data->>'filiere'));
 selected_track:=case selected_track when 'MPSI' then 'MP' when 'PCSI' then 'PSI' else selected_track end;
 selected_prepa:=left(nullif(regexp_replace(trim(coalesce(new.raw_user_meta_data->>'prepa','')),'\s+',' ','g'),''),120);
 selected_phone:=regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'[\s.\-()]','','g');
 if selected_phone !~ '^\+?[0-9]{8,15}$' then selected_phone:=null; end if;
 select p.id into inviter from public.profiles p
  where p.referral_code = upper(trim(coalesce(new.raw_user_meta_data->>'ref','')));
 insert into public.profiles(id,email,full_name,filiere,prepa,phone,referred_by)
 values(new.id,new.email,nullif(trim(new.raw_user_meta_data->>'full_name'),''),
  case when selected_track in ('MP','PSI','TSI','ECS','ECT','EST') then selected_track else null end,
  selected_prepa, selected_phone, inviter);
 insert into public.user_roles(user_id,role) values(new.id,'student');
 return new;
end;
$$;
revoke execute on function public.handle_new_user() from public,anon,authenticated;

-- Google sign-ups cannot send metadata: the page sends the saved code once logged in.
create or replace function private.claim_referral_core(code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me public.profiles%rowtype; inviter uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select * into me from public.profiles where id = auth.uid() for update;
  if not found or me.referred_by is not null or me.created_at < now() - interval '7 days' then return false; end if;
  select id into inviter from public.profiles where referral_code = upper(trim(coalesce(code, '')));
  if inviter is null or inviter = me.id then return false; end if;
  update public.profiles set referred_by = inviter where id = me.id;
  return true;
end $$;
revoke all on function private.claim_referral_core(text) from public, anon, authenticated;
grant execute on function private.claim_referral_core(text) to authenticated;

create or replace function public.claim_referral(code text)
returns boolean language sql security invoker set search_path = '' as $$ select private.claim_referral_core(code); $$;
revoke all on function public.claim_referral(text) from public, anon;
grant execute on function public.claim_referral(text) to authenticated;

create or replace function private.my_referral_count_core()
returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.profiles where auth.uid() is not null and referred_by = auth.uid();
$$;
revoke all on function private.my_referral_count_core() from public, anon, authenticated;
grant execute on function private.my_referral_count_core() to authenticated;

create or replace function public.my_referral_count()
returns integer language sql stable security invoker set search_path = '' as $$ select private.my_referral_count_core(); $$;
revoke all on function public.my_referral_count() from public, anon;
grant execute on function public.my_referral_count() to authenticated;

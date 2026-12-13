-- School requests: a teacher whose school is not on the list asks for it to be added, and an admin
-- adds it (or points the teacher at a school that already exists) or declines.
--
-- Access rule:
--   Teacher (pending, rejected, or without a school): reads their own request; creates or replaces
--     it only through request_new_school(). Choosing a listed school (request_school) withdraws it.
--   Approved teacher with a school: cannot request (they cannot move school by themself).
--   Admin: reads every request; decides through admin_approve_school_request() and
--     admin_reject_school_request(). Approving adds the school (or reuses the one with the same name
--     and city, or the one the admin picked) and sets it as the teacher's school. The teacher's
--     approval stays a separate step.
--   Student, parent, signed-out: nothing.
-- A request holds an adult's typed school name and city: no child's data.

create table public.school_requests (
  -- One request per teacher: a new one replaces the old.
  teacher_id uuid primary key references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  city text not null default '' check (char_length(city) <= 80),
  status text not null default 'pending' check (status in ('pending', 'rejected')),
  created_at timestamptz not null default now()
);
create index school_requests_status_idx on public.school_requests (status, created_at);
alter table public.school_requests enable row level security;
revoke all on public.school_requests from anon, authenticated;
grant select on public.school_requests to authenticated;
create policy school_requests_select on public.school_requests for select to authenticated
  using (teacher_id = (select auth.uid()) or public.is_admin());

-- A teacher asks for a school that is not on the list. The same conditions as request_school: a
-- teacher who is not approved, or has no school yet. The school they had chosen is cleared, so the
-- account waits on one thing. A rejected teacher goes back to pending.
create function public.request_new_school(p_name text, p_city text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_city text := regexp_replace(trim(coalesce(p_city, '')), '\s+', ' ', 'g');
begin
  if v_name = '' then
    raise exception 'bad_name';
  end if;
  if exists (select 1 from public.schools s where s.name = v_name and s.city = v_city) then
    raise exception 'school_exists';
  end if;
  update public.profiles
  set school_id = null,
      status = case when status = 'rejected' then 'pending'::public.teacher_status else status end
  where id = (select auth.uid()) and role = 'teacher' and (status <> 'approved' or school_id is null);
  if not found then
    raise exception 'not_allowed';
  end if;
  insert into public.school_requests (teacher_id, name, city)
  values ((select auth.uid()), v_name, v_city)
  on conflict (teacher_id) do update
    set name = excluded.name, city = excluded.city, status = 'pending', created_at = now();
end;
$$;

-- Choosing a listed school withdraws any request. Otherwise unchanged from the login redesign.
create or replace function public.request_school(p_school uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set school_id = p_school,
      status = case when status = 'rejected' then 'pending'::public.teacher_status else status end
  where id = (select auth.uid()) and role = 'teacher' and (status <> 'approved' or school_id is null);
  if not found then
    raise exception 'not_allowed';
  end if;
  delete from public.school_requests where teacher_id = (select auth.uid());
end;
$$;

-- An admin accepts a request. With p_school: the teacher meant a school already on the list.
-- Without: the school is added with p_name and p_city (the admin may correct the teacher's
-- spelling), or the existing school with that name and city is used. Returns the school's id.
create function public.admin_approve_school_request(p_teacher uuid, p_school uuid, p_name text, p_city text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_school uuid := p_school;
  v_name text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_city text := regexp_replace(trim(coalesce(p_city, '')), '\s+', ' ', 'g');
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  if not exists (select 1 from public.school_requests r where r.teacher_id = p_teacher) then
    raise exception 'not_found';
  end if;
  if v_school is null then
    if v_name = '' then
      raise exception 'bad_name';
    end if;
    select s.id into v_school from public.schools s where s.name = v_name and s.city = v_city;
    if v_school is null then
      insert into public.schools (name, city) values (v_name, v_city) returning id into v_school;
    end if;
  elsif not exists (select 1 from public.schools s where s.id = v_school) then
    raise exception 'not_found';
  end if;
  update public.profiles set school_id = v_school where id = p_teacher and role = 'teacher';
  delete from public.school_requests where teacher_id = p_teacher;
  return v_school;
end;
$$;

-- An admin declines a request. The teacher sees that it was declined and can choose a school
-- from the list or ask again.
create function public.admin_reject_school_request(p_teacher uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  update public.school_requests set status = 'rejected' where teacher_id = p_teacher;
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

revoke all on function
  public.request_new_school(text, text), public.request_school(uuid),
  public.admin_approve_school_request(uuid, uuid, text, text), public.admin_reject_school_request(uuid)
from public, anon;
grant execute on function
  public.request_new_school(text, text), public.request_school(uuid),
  public.admin_approve_school_request(uuid, uuid, text, text), public.admin_reject_school_request(uuid)
to authenticated;

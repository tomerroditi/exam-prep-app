-- Login redesign (issue #5).
--   Students: pick school, grade and class number, then type a personal code from the teacher.
--             A student is a row the teacher creates, not an auth user. An anonymous auth session
--             is linked to that row by claim_student(), so the same code works on any device.
--   Teachers: sign in with Google or email + password. New accounts are pending until an admin
--             approves them; only then can they add a class in their school.
--   Admins:   approve teachers, add schools, grant admin.
-- Written while both hosted projects hold no classes, students or attempts.

-- ---------------------------------------------------------------------------------------------
-- Schools
-- ---------------------------------------------------------------------------------------------
create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  city text not null default '' check (char_length(city) <= 80),
  created_at timestamptz not null default now(),
  unique (name, city)
);
alter table public.schools enable row level security;

-- ---------------------------------------------------------------------------------------------
-- Profiles: adults only from here on (teacher, parent). Students move to public.students.
-- ---------------------------------------------------------------------------------------------
create type public.teacher_status as enum ('pending', 'approved', 'rejected');

alter table public.profiles
  add column email text,
  add column status public.teacher_status not null default 'pending',
  add column is_admin boolean not null default false,
  add column school_id uuid references public.schools (id) on delete set null,
  add constraint profiles_no_students check (role <> 'student');

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then
    return new;
  end if;
  insert into public.profiles (id, role, display_name, email)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'parent' then 'parent'::public.user_role else 'teacher'::public.user_role end,
    -- display_name comes from the email sign-up form; full_name / name from Google.
    left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(new.email, '@', 1)
    ), 80),
    new.email
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Classes: a grade and a class number inside a school. The join code is gone.
-- ---------------------------------------------------------------------------------------------
drop function public.join_class(text, text);
drop table public.enrolments;

alter table public.classes
  drop column join_code,
  drop column name,
  add column school_id uuid not null references public.schools (id) on delete restrict,
  add column grade smallint not null check (grade between 1 and 12),
  add column class_number smallint not null check (class_number between 1 and 30),
  add constraint classes_unique_in_school unique (school_id, grade, class_number);
drop function public.generate_join_code();

-- ---------------------------------------------------------------------------------------------
-- Students and their personal codes
-- ---------------------------------------------------------------------------------------------
-- No 0/O/1/I: the code is read from a printed slip and typed by nine-year-olds.
create function public.generate_student_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
begin
  for i in 1..6 loop
    code := code || substr(alphabet, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % 32), 1);
  end loop;
  return code;
end;
$$;

create table public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  -- The student's only credential. Unique inside the class, which is what the login screen selects.
  code text not null default public.generate_student_code(),
  created_at timestamptz not null default now(),
  unique (class_id, code)
);
create index students_class_idx on public.students (class_id);
alter table public.students enable row level security;

-- Which student an anonymous auth session is acting as. Written only by claim_student().
create table public.student_sessions (
  auth_user_id uuid primary key references auth.users (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index student_sessions_student_idx on public.student_sessions (student_id);
alter table public.student_sessions enable row level security;

-- Wrong-code log, read only by claim_student() to slow down guessing. No policies: no client access.
create table public.claim_failures (
  id bigint generated always as identity primary key,
  auth_user_id uuid not null,
  class_id uuid not null,
  created_at timestamptz not null default now()
);
create index claim_failures_class_idx on public.claim_failures (class_id, created_at);
create index claim_failures_user_idx on public.claim_failures (auth_user_id, created_at);
alter table public.claim_failures enable row level security;
revoke all on public.claim_failures from anon, authenticated;

-- Attempts, summaries and parent links now point at students instead of profiles.
alter table public.attempts drop constraint attempts_student_id_fkey,
  add constraint attempts_student_id_fkey foreign key (student_id) references public.students (id) on delete cascade;
alter table public.progress_summaries drop constraint progress_summaries_student_id_fkey,
  add constraint progress_summaries_student_id_fkey foreign key (student_id) references public.students (id) on delete cascade;
alter table public.parent_links drop constraint parent_links_student_id_fkey,
  add constraint parent_links_student_id_fkey foreign key (student_id) references public.students (id) on delete cascade;

-- ---------------------------------------------------------------------------------------------
-- Policy helpers (SECURITY DEFINER so policies can look across tables without recursing)
-- ---------------------------------------------------------------------------------------------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin);
$$;

create function public.is_approved_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'teacher' and p.status = 'approved'
  );
$$;

create function public.my_school_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.school_id from public.profiles p where p.id = (select auth.uid());
$$;

create function public.current_student_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select s.student_id from public.student_sessions s where s.auth_user_id = (select auth.uid());
$$;

-- A teacher who is no longer approved loses access to their classes and students.
create or replace function public.owns_class(p_class uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.classes c
    join public.profiles p on p.id = c.teacher_id
    where c.id = p_class and c.teacher_id = (select auth.uid()) and p.status = 'approved'
  );
$$;

create or replace function public.is_teacher_of(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.students s
    join public.classes c on c.id = s.class_id
    join public.profiles p on p.id = c.teacher_id
    where s.id = p_student and c.teacher_id = (select auth.uid()) and p.status = 'approved'
  );
$$;

create or replace function public.is_enrolled_in(p_class uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.students s
    where s.id = public.current_student_id() and s.class_id = p_class
  );
$$;

-- ---------------------------------------------------------------------------------------------
-- Functions the app calls
-- ---------------------------------------------------------------------------------------------
-- The class picker on the login screen. Returns no teacher, no students, nothing but the labels.
create function public.list_school_classes(p_school uuid)
returns table (id uuid, grade smallint, class_number smallint)
language sql stable security definer set search_path = '' as $$
  select c.id, c.grade, c.class_number from public.classes c
  where c.school_id = p_school
  order by c.grade, c.class_number;
$$;

-- Student sign-in. Called by an anonymous auth session. Returns {"student_id": ...} or
-- {"error": "bad_code" | "too_many_attempts"}: it must not raise on a wrong code, because raising
-- would roll back the row that counts the failure.
create function public.claim_student(p_class uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_student uuid;
  v_mine int;
  v_class int;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  -- A teacher or parent account cannot act as a student.
  if exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'not_a_student';
  end if;

  select count(*) into v_mine from public.claim_failures
  where auth_user_id = v_uid and created_at > now() - interval '15 minutes';
  select count(*) into v_class from public.claim_failures
  where class_id = p_class and created_at > now() - interval '15 minutes';
  if v_mine >= 5 or v_class >= 30 then
    return jsonb_build_object('error', 'too_many_attempts');
  end if;

  select s.id into v_student from public.students s
  where s.class_id = p_class and s.code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  if not found then
    insert into public.claim_failures (auth_user_id, class_id) values (v_uid, p_class);
    delete from public.claim_failures where created_at < now() - interval '1 day';
    return jsonb_build_object('error', 'bad_code');
  end if;

  insert into public.student_sessions (auth_user_id, student_id) values (v_uid, v_student)
  on conflict (auth_user_id) do update set student_id = excluded.student_id, created_at = now();
  return jsonb_build_object('student_id', v_student);
end;
$$;

-- A lost or leaked code: new code, and every device signed in with the old one is signed out.
create function public.regenerate_student_code(p_student uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_code text := public.generate_student_code();
begin
  if not public.is_teacher_of(p_student) then
    raise exception 'not_allowed';
  end if;
  update public.students set code = v_code where id = p_student;
  delete from public.student_sessions where student_id = p_student;
  return v_code;
end;
$$;

-- A teacher picks their school: while waiting for approval, or when they have none yet (an admin
-- set up by hand). Approved teachers with a school cannot move themselves. A rejected teacher who
-- picks again goes back to pending.
create function public.request_school(p_school uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set school_id = p_school,
      status = case when status = 'rejected' then 'pending'::public.teacher_status else status end
  where id = (select auth.uid()) and role = 'teacher' and (status <> 'approved' or school_id is null);
  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

create function public.admin_set_teacher_status(p_teacher uuid, p_status public.teacher_status) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  update public.profiles set status = p_status where id = p_teacher and role = 'teacher';
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

-- Granting admin also approves the account. An admin cannot remove their own admin flag, so the
-- last admin cannot lock everyone out by accident.
create function public.admin_set_admin(p_user uuid, p_is_admin boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  if p_user = (select auth.uid()) and not p_is_admin then
    raise exception 'cannot_demote_self';
  end if;
  update public.profiles
  set is_admin = p_is_admin, status = case when p_is_admin then 'approved'::public.teacher_status else status end
  where id = p_user and role = 'teacher';
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

-- Supabase exposes every public function as an RPC endpoint to anon and authenticated by default.
revoke all on function
  public.generate_student_code(), public.is_admin(), public.is_approved_teacher(), public.my_school_id(),
  public.current_student_id(), public.list_school_classes(uuid), public.claim_student(uuid, text),
  public.regenerate_student_code(uuid), public.request_school(uuid),
  public.admin_set_teacher_status(uuid, public.teacher_status), public.admin_set_admin(uuid, boolean)
from public, anon;
grant execute on function
  public.generate_student_code(), public.is_admin(), public.is_approved_teacher(), public.my_school_id(),
  public.current_student_id(), public.list_school_classes(uuid), public.claim_student(uuid, text),
  public.regenerate_student_code(uuid), public.request_school(uuid),
  public.admin_set_teacher_status(uuid, public.teacher_status), public.admin_set_admin(uuid, boolean)
to authenticated;
-- The pickers run before anyone has signed in.
grant execute on function public.list_school_classes(uuid) to anon;

-- ---------------------------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------------------------
-- schools: names are public (the login screen lists them). Only admins write.
create policy schools_select on public.schools for select to anon, authenticated using (true);
create policy schools_insert on public.schools for insert to authenticated with check (public.is_admin());
create policy schools_update on public.schools for update to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy schools_delete on public.schools for delete to authenticated using (public.is_admin());

-- profiles: yourself; admins see every adult account. status, is_admin and school_id change only
-- through the functions above (the column grant from the first migration still applies).
drop policy profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

-- classes: an approved teacher creates classes in their own school and can change only unlock_all.
drop policy classes_select on public.classes;
drop policy classes_insert on public.classes;
drop policy classes_update on public.classes;
drop policy classes_delete on public.classes;
create policy classes_select on public.classes for select to authenticated
using (teacher_id = (select auth.uid()) or public.is_enrolled_in(id) or public.is_admin());
create policy classes_insert on public.classes for insert to authenticated
with check (
  teacher_id = (select auth.uid())
  and public.is_approved_teacher()
  and school_id = public.my_school_id()
);
create policy classes_update on public.classes for update to authenticated
using (public.owns_class(id)) with check (public.owns_class(id));
create policy classes_delete on public.classes for delete to authenticated
using (public.owns_class(id));
revoke update on public.classes from authenticated;
grant update (unlock_all) on public.classes to authenticated;

-- students: the teacher manages the list; a student reads their own row. The code is never
-- supplied by a client: inserts may set only the class and the name.
create policy students_select on public.students for select to authenticated
using (id = public.current_student_id() or public.owns_class(class_id) or public.is_parent_of(id));
create policy students_insert on public.students for insert to authenticated
with check (public.owns_class(class_id));
create policy students_update on public.students for update to authenticated
using (public.owns_class(class_id)) with check (public.owns_class(class_id));
create policy students_delete on public.students for delete to authenticated
using (public.owns_class(class_id));
revoke insert, update on public.students from authenticated;
revoke all on public.students from anon;
grant insert (class_id, display_name) on public.students to authenticated;
grant update (display_name) on public.students to authenticated;

-- student_sessions: a session reads and ends itself. Rows are created only by claim_student().
create policy student_sessions_select on public.student_sessions for select to authenticated
using (auth_user_id = (select auth.uid()));
create policy student_sessions_delete on public.student_sessions for delete to authenticated
using (auth_user_id = (select auth.uid()));
revoke insert, update on public.student_sessions from anon, authenticated;

drop policy parent_links_select on public.parent_links;
create policy parent_links_select on public.parent_links for select to authenticated
using (parent_id = (select auth.uid()) or student_id = public.current_student_id());

-- attempts: the signed-in student writes and reads their own; teacher and parent read.
drop policy attempts_insert on public.attempts;
drop policy attempts_select on public.attempts;
create policy attempts_insert on public.attempts for insert to authenticated
with check (student_id = public.current_student_id());
create policy attempts_select on public.attempts for select to authenticated
using (student_id = public.current_student_id() or public.is_teacher_of(student_id) or public.is_parent_of(student_id));

drop policy progress_summaries_select on public.progress_summaries;
create policy progress_summaries_select on public.progress_summaries for select to authenticated
using (student_id = public.current_student_id() or public.is_teacher_of(student_id) or public.is_parent_of(student_id));

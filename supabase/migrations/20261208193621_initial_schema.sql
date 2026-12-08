-- Initial schema: identity, classes, content, attempts, entitlements, and the RLS that guards them.
-- RLS is the whole authorization model: the browser queries these tables directly.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------------------------
create type public.user_role as enum ('student', 'teacher', 'parent');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  locale text not null default 'he',
  created_at timestamptz not null default now()
);

-- Teachers and parents sign up with email; their profile comes from sign-up metadata.
-- Students are anonymous auth users and get their profile from join_class() instead.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then
    return new;
  end if;
  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    -- Never trust metadata to grant "student": that role exists only through join_class().
    case when new.raw_user_meta_data ->> 'role' = 'parent' then 'parent'::public.user_role else 'teacher'::public.user_role end,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------------------------
-- Classes and enrolment
-- ---------------------------------------------------------------------------------------------
-- No 0/O/1/I: the code is read aloud in a classroom and typed by nine-year-olds.
create function public.generate_join_code() returns text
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

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  join_code text not null unique default public.generate_join_code(),
  unlock_all boolean not null default false,
  created_at timestamptz not null default now()
);
create index classes_teacher_idx on public.classes (teacher_id);

create table public.enrolments (
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, student_id)
);
create index enrolments_student_idx on public.enrolments (student_id);

create table public.parent_links (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id)
);

-- Policy helpers. SECURITY DEFINER so a policy on one table can look at another without
-- triggering that table's policies (which would recurse).
create function public.is_teacher_of(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.enrolments e
    join public.classes c on c.id = e.class_id
    where e.student_id = p_student and c.teacher_id = (select auth.uid())
  );
$$;

create function public.is_parent_of(p_student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.parent_links l
    where l.student_id = p_student and l.parent_id = (select auth.uid())
  );
$$;

create function public.owns_class(p_class uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes c where c.id = p_class and c.teacher_id = (select auth.uid()));
$$;

create function public.is_enrolled_in(p_class uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.enrolments e where e.class_id = p_class and e.student_id = (select auth.uid()));
$$;

-- The only way a student account comes to exist. Called by an anonymous auth user.
create function public.join_class(p_code text, p_display_name text) returns public.classes
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_class public.classes;
  v_name text := trim(regexp_replace(p_display_name, '\s+', ' ', 'g'));
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  if v_name = '' then
    raise exception 'name_required';
  end if;
  select * into v_class from public.classes
  where join_code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  if not found then
    raise exception 'class_not_found';
  end if;
  insert into public.profiles (id, role, display_name) values (v_uid, 'student', v_name)
  on conflict (id) do update set display_name = excluded.display_name
  where public.profiles.role = 'student';
  -- A teacher or parent account cannot enrol itself as a student.
  if (select role from public.profiles where id = v_uid) <> 'student' then
    raise exception 'not_a_student';
  end if;
  insert into public.enrolments (class_id, student_id) values (v_class.id, v_uid)
  on conflict do nothing;
  return v_class;
end;
$$;
revoke all on function public.join_class(text, text) from public, anon;
grant execute on function public.join_class(text, text) to authenticated;

-- Supabase grants execute on new public functions to anon and authenticated by default, which
-- exposes them as RPC endpoints. Signed-out callers get none of them; the trigger function gets
-- no callers at all.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_teacher_of(uuid) from public, anon;
revoke all on function public.is_parent_of(uuid) from public, anon;
revoke all on function public.owns_class(uuid) from public, anon;
revoke all on function public.is_enrolled_in(uuid) from public, anon;
revoke all on function public.generate_join_code() from public, anon;
grant execute on function public.is_teacher_of(uuid), public.is_parent_of(uuid), public.owns_class(uuid),
  public.is_enrolled_in(uuid), public.generate_join_code() to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Content. Structure is language-neutral; every human-readable string lives in a translations
-- table keyed by locale, from the first migration (see the stack doc, "Languages and direction").
-- V0 ships the nouns unit as files in src/content; these tables are where it moves next.
-- ---------------------------------------------------------------------------------------------
create table public.units (
  id text primary key,
  subject text not null,
  grade smallint,
  default_locale text not null default 'he',
  created_at timestamptz not null default now()
);

create table public.unit_translations (
  unit_id text not null references public.units (id) on delete cascade,
  locale text not null,
  title text not null,
  description text,
  primary key (unit_id, locale)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  unit_id text not null references public.units (id) on delete cascade,
  activity_id text not null,
  level smallint not null check (level >= 0),
  topic text not null,
  -- Language-neutral structure only: answer index, item kind, media keys.
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index questions_lookup_idx on public.questions (unit_id, activity_id, level);

create table public.question_translations (
  question_id uuid not null references public.questions (id) on delete cascade,
  locale text not null,
  -- Prompt, options and explanation in this locale.
  payload jsonb not null,
  primary key (question_id, locale)
);

insert into public.units (id, subject, grade, default_locale) values ('he-nouns-grade4', 'hebrew-language', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-nouns-grade4', 'he', 'שמות עצם', 'אדם, בעל חיים, חפץ, מקום ורעיון · זכר ונקבה · יחיד ורבים');

-- ---------------------------------------------------------------------------------------------
-- Attempts (append-only) and nightly summaries
-- ---------------------------------------------------------------------------------------------
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  unit_id text not null references public.units (id),
  activity_id text not null,
  level smallint not null check (level >= 0),
  score smallint not null check (score between 0 and 100),
  correct smallint not null check (correct >= 0),
  total smallint not null check (total > 0),
  -- { "<topic>": { "ok": n, "bad": n } }
  topics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index attempts_student_idx on public.attempts (student_id, unit_id, created_at desc);

-- Teacher dashboards read these pre-computed rows instead of scanning raw attempts.
-- Filled by the Worker's nightly Cron Trigger (service role); nothing else writes here.
create table public.progress_summaries (
  student_id uuid not null references public.profiles (id) on delete cascade,
  unit_id text not null references public.units (id),
  activity_id text not null,
  level smallint not null,
  best_score smallint not null,
  plays integer not null,
  last_played_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (student_id, unit_id, activity_id, level)
);

-- ---------------------------------------------------------------------------------------------
-- Entitlements. Everything is free today; hasAccess() is the only reader.
-- ---------------------------------------------------------------------------------------------
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  class_id uuid references public.classes (id) on delete cascade,
  feature text not null,
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  check (num_nonnulls(user_id, class_id) = 1)
);
create index entitlements_user_idx on public.entitlements (user_id);
create index entitlements_class_idx on public.entitlements (class_id);

-- ---------------------------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.enrolments enable row level security;
alter table public.parent_links enable row level security;
alter table public.units enable row level security;
alter table public.unit_translations enable row level security;
alter table public.questions enable row level security;
alter table public.question_translations enable row level security;
alter table public.attempts enable row level security;
alter table public.progress_summaries enable row level security;
alter table public.entitlements enable row level security;

-- profiles: yourself, your students, your children.
create policy profiles_select on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_teacher_of(id) or public.is_parent_of(id));
create policy profiles_update_own on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Role must not be self-editable: column privilege, since a policy cannot compare old and new.
revoke update on public.profiles from authenticated;
grant update (display_name, locale) on public.profiles to authenticated;

-- classes: the teacher owns them; an enrolled student may read theirs (name, unlock_all).
create policy classes_select on public.classes for select to authenticated
using (teacher_id = (select auth.uid()) or public.is_enrolled_in(id));
create policy classes_insert on public.classes for insert to authenticated
with check (
  teacher_id = (select auth.uid())
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'teacher')
);
create policy classes_update on public.classes for update to authenticated
using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy classes_delete on public.classes for delete to authenticated
using (teacher_id = (select auth.uid()));

-- enrolments: rows are created only by join_class(); the teacher may remove a student.
create policy enrolments_select on public.enrolments for select to authenticated
using (student_id = (select auth.uid()) or public.owns_class(class_id));
create policy enrolments_delete on public.enrolments for delete to authenticated
using (public.owns_class(class_id));

-- parent_links: readable by both ends. Creating a link needs an invite flow (not built yet),
-- so there is deliberately no insert policy.
create policy parent_links_select on public.parent_links for select to authenticated
using (parent_id = (select auth.uid()) or student_id = (select auth.uid()));

-- Content: any signed-in user reads; only the service role writes.
create policy units_select on public.units for select to authenticated using (true);
create policy unit_translations_select on public.unit_translations for select to authenticated using (true);
create policy questions_select on public.questions for select to authenticated using (true);
create policy question_translations_select on public.question_translations for select to authenticated using (true);

-- attempts: a student writes and reads their own; teacher and parent read. Nobody updates or deletes.
create policy attempts_insert on public.attempts for insert to authenticated
with check (
  student_id = (select auth.uid())
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'student')
);
create policy attempts_select on public.attempts for select to authenticated
using (student_id = (select auth.uid()) or public.is_teacher_of(student_id) or public.is_parent_of(student_id));

create policy progress_summaries_select on public.progress_summaries for select to authenticated
using (student_id = (select auth.uid()) or public.is_teacher_of(student_id) or public.is_parent_of(student_id));

create policy entitlements_select on public.entitlements for select to authenticated
using (user_id = (select auth.uid()) or (class_id is not null and (public.owns_class(class_id) or public.is_enrolled_in(class_id))));

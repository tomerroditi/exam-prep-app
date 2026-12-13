-- Audit log: who did what, when, for the actions that change who can reach children's data.
-- Rows are written by triggers, so no screen and no function can forget to log, and a change
-- made by hand in the SQL editor is logged too (with no actor). Admins read it; nobody writes,
-- changes or deletes it. It never holds a child's name or a personal code: ids only.

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  -- The signed-in adult. Null means the change was made outside the app (SQL editor, a migration).
  actor_id uuid,
  action text not null,
  target_table text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb
);
create index audit_log_at_idx on public.audit_log (at desc);
create index audit_log_target_idx on public.audit_log (target_id);

alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
create policy audit_log_select on public.audit_log for select to authenticated
  using (public.is_admin());

-- Append-only for everyone, the database owner included. A retention rule, when one is decided,
-- is a new migration that says so.
create function public.audit_log_is_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'audit_log is append-only';
end;
$$;
create trigger audit_log_no_change before update or delete on public.audit_log
  for each row execute function public.audit_log_is_append_only();
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function public.audit_log_is_append_only();

create function public.write_audit_log() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
begin
  if tg_table_name = 'profiles' then
    if tg_op = 'DELETE' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'account_removed', 'profiles', old.id, jsonb_build_object('role', old.role));
    elsif tg_op = 'INSERT' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'account_created', 'profiles', new.id, jsonb_build_object('role', new.role));
    else
      if new.status is distinct from old.status then
        insert into public.audit_log (actor_id, action, target_table, target_id, details)
        values (v_actor, 'teacher_status_changed', 'profiles', new.id, jsonb_build_object('from', old.status, 'to', new.status));
      end if;
      if new.is_admin is distinct from old.is_admin then
        insert into public.audit_log (actor_id, action, target_table, target_id, details)
        values (v_actor, case when new.is_admin then 'admin_granted' else 'admin_removed' end, 'profiles', new.id, '{}'::jsonb);
      end if;
      if new.school_id is distinct from old.school_id then
        insert into public.audit_log (actor_id, action, target_table, target_id, details)
        values (v_actor, 'teacher_school_changed', 'profiles', new.id, jsonb_build_object('from', old.school_id, 'to', new.school_id));
      end if;
    end if;
  elsif tg_table_name = 'schools' then
    if tg_op = 'DELETE' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'school_removed', 'schools', old.id, jsonb_build_object('name', old.name));
    else
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, case when tg_op = 'INSERT' then 'school_added' else 'school_changed' end, 'schools', new.id, jsonb_build_object('name', new.name));
    end if;
  elsif tg_table_name = 'classes' then
    if tg_op = 'DELETE' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'class_removed', 'classes', old.id, jsonb_build_object('school_id', old.school_id, 'grade', old.grade, 'class_number', old.class_number));
    else
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'class_added', 'classes', new.id, jsonb_build_object('school_id', new.school_id, 'grade', new.grade, 'class_number', new.class_number));
    end if;
  elsif tg_table_name = 'students' then
    -- Ids only: never the child's name, never the code.
    if tg_op = 'DELETE' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'student_removed', 'students', old.id, jsonb_build_object('class_id', old.class_id));
    elsif tg_op = 'INSERT' then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'student_added', 'students', new.id, jsonb_build_object('class_id', new.class_id));
    elsif new.code is distinct from old.code then
      insert into public.audit_log (actor_id, action, target_table, target_id, details)
      values (v_actor, 'student_code_changed', 'students', new.id, jsonb_build_object('class_id', new.class_id));
    end if;
  end if;
  return null;
end;
$$;
revoke all on function public.write_audit_log(), public.audit_log_is_append_only() from public, anon, authenticated;

create trigger audit_profiles after insert or update or delete on public.profiles
  for each row execute function public.write_audit_log();
create trigger audit_schools after insert or update or delete on public.schools
  for each row execute function public.write_audit_log();
create trigger audit_classes after insert or delete on public.classes
  for each row execute function public.write_audit_log();
create trigger audit_students after insert or update or delete on public.students
  for each row execute function public.write_audit_log();

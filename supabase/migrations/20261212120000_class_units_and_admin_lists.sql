-- Units per class, and what an admin may see about a class (docs/adr/0001, docs/adr/0002).
--   Teacher: switches units on and off for their own classes; unlock-all becomes per class and unit.
--   Student: reads the units of their own class, so the home page shows only those.
--   Admin:   lists every class with a student count, and the names in one class. No codes, no attempts.
-- Additive only: the code already deployed keeps reading classes.unlock_all until it is replaced.

-- ---------------------------------------------------------------------------------------------
-- class_units: a unit switched on for a class
-- ---------------------------------------------------------------------------------------------
create table public.class_units (
  class_id uuid not null references public.classes (id) on delete cascade,
  unit_id text not null references public.units (id) on delete cascade,
  -- Teacher override: every level of this unit is open for the whole class.
  unlock_all boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (class_id, unit_id)
);
alter table public.class_units enable row level security;

-- Classes that exist today have been using the nouns unit, the only one there was.
insert into public.class_units (class_id, unit_id, unlock_all)
select c.id, 'he-nouns-grade4', c.unlock_all from public.classes c;

comment on column public.classes.unlock_all is 'deprecated 2026-12-12: unlock-all is per class and unit, in class_units.unlock_all';

-- The teacher of the class writes; the teacher and the class's students read. owns_class requires
-- an approved teacher, so rejecting a teacher cuts this off too. Admins do not need these rows.
create policy class_units_select on public.class_units for select to authenticated
using (public.owns_class(class_id) or public.is_enrolled_in(class_id));
create policy class_units_insert on public.class_units for insert to authenticated
with check (public.owns_class(class_id));
create policy class_units_update on public.class_units for update to authenticated
using (public.owns_class(class_id)) with check (public.owns_class(class_id));
create policy class_units_delete on public.class_units for delete to authenticated
using (public.owns_class(class_id));

-- A row is a class and a unit: neither may be changed afterwards, only the switch.
revoke all on public.class_units from anon;
revoke insert, update on public.class_units from authenticated;
grant insert (class_id, unit_id) on public.class_units to authenticated;
grant update (unlock_all) on public.class_units to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Admin lists. The students policy still gives an admin no rows: these two functions are the
-- only way an admin reads anything about a student, and they return no code and no attempts.
-- ---------------------------------------------------------------------------------------------
create function public.admin_list_classes()
returns table (id uuid, teacher_id uuid, school_id uuid, grade smallint, class_number smallint, student_count bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  return query
    select c.id, c.teacher_id, c.school_id, c.grade, c.class_number,
           (select count(*) from public.students s where s.class_id = c.id)
    from public.classes c
    order by c.grade, c.class_number;
end;
$$;

create function public.admin_list_class_students(p_class uuid)
returns table (id uuid, display_name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  return query
    select s.id, s.display_name
    from public.students s
    where s.class_id = p_class
    order by s.display_name;
end;
$$;

revoke all on function public.admin_list_classes(), public.admin_list_class_students(uuid) from public, anon;
grant execute on function public.admin_list_classes(), public.admin_list_class_students(uuid) to authenticated;

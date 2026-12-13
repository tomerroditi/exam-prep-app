-- Mock data for the staging database. Staging data is throwaway; never run this on production.
--
-- Makes one teacher an approved admin, then gives them a school, two grade-4 classes with every
-- grade-4 unit on, made-up students and three weeks of attempts, so the teacher and admin screens
-- have something to show.
--
--   psql "$STAGING_DB_URL" -v admin_email=you@example.com -f supabase/seeds/staging_mock.sql
--
-- In the Supabase SQL editor (no psql variables): replace :'admin_email' below with the email in
-- quotes and run the whole file.
--
-- The teacher must have signed up already (an auth user and a profiles row). The school is the
-- one they requested if they have a pending school request, else the one they chose, else a mock
-- school. The script runs in one transaction and refuses to run if that teacher already has
-- classes, so it never doubles the data or touches real classes.
-- Students get their codes from the column default; the teacher reads them on the Students page.

begin;

select set_config('seed.admin_email', :'admin_email', true);

do $$
declare
  v_email text := current_setting('seed.admin_email');
  v_teacher uuid;
  v_school uuid;
  v_req record;
  v_class uuid;
  v_n int;
begin
  select id, school_id into v_teacher, v_school
  from public.profiles where lower(email) = lower(v_email) and role = 'teacher';
  if v_teacher is null then
    raise exception 'no teacher profile for that email: sign up on staging first';
  end if;
  if exists (select 1 from public.classes where teacher_id = v_teacher) then
    raise exception 'that teacher already has classes: the seed runs only once per teacher';
  end if;

  -- The first admin is set by hand (.claude/rules/accounts-and-login.md).
  select * into v_req from public.school_requests where teacher_id = v_teacher and status = 'pending';
  if found then
    select id into v_school from public.schools where name = v_req.name and city = v_req.city;
    if v_school is null then
      insert into public.schools (name, city) values (v_req.name, v_req.city) returning id into v_school;
    end if;
    delete from public.school_requests where teacher_id = v_teacher;
  elsif v_school is null then
    select id into v_school from public.schools where name = 'בית ספר לדוגמה' and city = 'תל אביב';
    if v_school is null then
      insert into public.schools (name, city) values ('בית ספר לדוגמה', 'תל אביב') returning id into v_school;
    end if;
  end if;
  update public.profiles set is_admin = true, status = 'approved', school_id = v_school where id = v_teacher;

  -- More schools, so the picker on the welcome screen has a list.
  insert into public.schools (name, city)
  select x.name, x.city from (values ('אורט', 'נתניה'), ('הרצוג', 'כפר סבא')) x(name, city)
  where not exists (select 1 from public.schools s where s.name = x.name and s.city = x.city);

  -- Two grade-4 classes, every grade-4 unit on; bonus games on in the first only.
  for v_n in 1..2 loop
    if exists (select 1 from public.classes where school_id = v_school and grade = 4 and class_number = v_n) then
      raise exception 'grade 4 class % already exists in that school', v_n;
    end if;
    insert into public.classes (teacher_id, school_id, grade, class_number)
    values (v_teacher, v_school, 4, v_n) returning id into v_class;
    insert into public.class_units (class_id, unit_id) select v_class, u.id from public.units u where u.grade = 4;
    if v_n = 1 then
      insert into public.class_bonus_games (class_id, game_id) values (v_class, 'rocket'), (v_class, 'treasure');
    end if;
    insert into public.students (class_id, display_name)
    select v_class, nm from unnest(case v_n
      when 1 then array['נועה', 'איתי', 'מאיה', 'יונתן', 'תמר', 'אורי', 'שירה', 'דניאל', 'רוני', 'עומר']
      else array['ליאור', 'אביגיל', 'נדב', 'הילה', 'עידו', 'יעל', 'אלון', 'מיכל'] end) nm;
  end loop;

  -- Attempts over the last three weeks. Each student has a skill and an engagement level, so the
  -- progress page shows strong and weak students and weak topics. Levels are 0-based; the deeper
  -- levels are played mostly by the stronger students, and mostly in the nouns unit.
  -- Activity ids and topics are the units' own (src/units/<unit>/config.ts, src/content/<unit>/).
  create temp table seed_acts (unit text, act text, topic text) on commit drop;
  insert into seed_acts values
    ('he-nouns-grade4', 'isnoun', 'noun'), ('he-nouns-grade4', 'kind', 'kind'),
    ('he-nouns-grade4', 'gender', 'gender'), ('he-nouns-grade4', 'plural', 'number'),
    ('he-nouns-grade4', 'fill', 'agree'), ('he-nouns-grade4', 'find', 'find'),
    ('he-nouns-grade4', 'balloons', 'noun'), ('he-nouns-grade4', 'memory', 'number'),
    ('he-connectives-grade4', 'fill', 'cause'), ('he-connectives-grade4', 'classify', 'contrast'),
    ('he-connectives-grade4', 'relation', 'time'), ('he-connectives-grade4', 'tf', 'result'),
    ('he-connectives-grade4', 'read', 'add'),
    ('he-persons-tenses-grade4', 'who', 'pron'), ('he-persons-tenses-grade4', 'tense', 'tense'),
    ('he-persons-tenses-grade4', 'fill', 'conj'), ('he-persons-tenses-grade4', 'command', 'imp'),
    ('he-persons-tenses-grade4', 'tf', 'agree'),
    ('he-referents-grade4', 'mark', 'spot'), ('he-referents-grade4', 'who', 'refer'),
    ('he-referents-grade4', 'complete', 'agree'), ('he-referents-grade4', 'synonym', 'synonym'),
    ('he-referents-grade4', 'number', 'number');

  create temp table seed_skill on commit drop as
  select s.id, 0.35 + random() * 0.6 as skill, random() as eng
  from public.students s join public.classes c on c.id = s.class_id
  where c.teacher_id = v_teacher;

  insert into public.attempts (student_id, unit_id, activity_id, level, score, correct, total, topics, created_at)
  select x.id, x.unit, x.act, x.lvl, round(100.0 * x.ok / 8), x.ok, 8,
         jsonb_build_object(x.topic, jsonb_build_object('ok', x.ok, 'bad', 8 - x.ok)),
         now() - random() * interval '21 days' - random() * interval '8 hours'
  from (
    select k.id, a.unit, a.act, a.topic, l.lvl,
           least(8, greatest(0, round(8 * (k.skill - 0.1 * l.lvl + (random() - 0.5) * 0.35 + 0.05 * r.rep))))::int as ok
    from seed_skill k
    cross join seed_acts a
    cross join generate_series(0, 2) l(lvl)
    cross join generate_series(0, 2) r(rep)
    where random() < k.eng
      * case a.unit when 'he-nouns-grade4' then 0.9 when 'he-connectives-grade4' then 0.6 else 0.35 end
      * case l.lvl when 0 then 1 when 1 then k.skill * 0.8 else k.skill * 0.4 end
      * case r.rep when 0 then 1 when 1 then 0.4 else 0.15 end
  ) x;

  raise notice 'seeded: % students, % attempts',
    (select count(*) from seed_skill),
    (select count(*) from public.attempts t join seed_skill k on k.id = t.student_id);
end;
$$;

commit;

-- Access-rule checks. Run the whole file in the Supabase SQL editor (or psql) as one script.
-- It creates fixture users, acts as each role, and ends by RAISING the outcome, which aborts the
-- transaction: nothing it creates is kept. The error text is either
--   ALL <n> CHECKS PASSED
-- or FAILED followed by one line per failing check:  n | test | got | want
-- ("want" ERROR means any error is the expected outcome).
begin;
create temp table r (n int generated always as identity, test text, got text, want text) on commit drop;
grant all on r to authenticated, anon;

-- a1..a3 teachers, ad admin (Google-style metadata), b1..b4 anonymous sessions, c1 parent.
insert into auth.users (id, instance_id, aud, role, email, is_anonymous, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','t1@example.test',false,'{"display_name":"T1","role":"teacher"}'),
 ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','t2@example.test',false,'{"display_name":"T2","role":"student"}'),
 ('00000000-0000-0000-0000-0000000000a3','00000000-0000-0000-0000-000000000000','authenticated','authenticated','t3@example.test',false,'{"display_name":"T3"}'),
 ('00000000-0000-0000-0000-0000000000ad','00000000-0000-0000-0000-000000000000','authenticated','authenticated','adm@example.test',false,'{"full_name":"Admin G"}'),
 ('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000b3','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000b4','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','p1@example.test',false,'{"display_name":"P1","role":"parent"}');
insert into r(test,got,want) select 'trigger: metadata role=student becomes teacher', role::text, 'teacher' from public.profiles where id='00000000-0000-0000-0000-0000000000a2';
insert into r(test,got,want) select 'trigger: new teacher is pending, email copied', status||':'||email, 'pending:t1@example.test' from public.profiles where id='00000000-0000-0000-0000-0000000000a1';
insert into r(test,got,want) select 'trigger: Google full_name becomes display name', display_name, 'Admin G' from public.profiles where id='00000000-0000-0000-0000-0000000000ad';
insert into r(test,got,want) select 'trigger: anonymous user gets no profile', count(*)::text, '0' from public.profiles where id::text like '%-0000000000b_';
insert into r(test,got,want) select 'every public table has RLS on', count(*)::text, '0' from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity;
-- The first admin is set by hand, exactly like this.
update public.profiles set is_admin=true, status='approved' where id='00000000-0000-0000-0000-0000000000ad';

create function pg_temp.as_user(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true), set_config('role','authenticated',true);
$$;
create function pg_temp.try(label text, q text, want text) returns void language plpgsql as $$
declare g text;
begin
  begin execute q into g; exception when others then g := 'ERROR: '||sqlerrm; end;
  insert into r(test,got,want) values (label, coalesce(g,'null'), want);
end $$;

-- Pending teacher
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('pending T1 cannot add a school', $q$ with i as (insert into public.schools(name) values ('X') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('pending T1 cannot approve self by RPC', $q$ with x as (select public.admin_set_teacher_status('00000000-0000-0000-0000-0000000000a1','approved')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('pending T1 cannot make self admin by RPC', $q$ with x as (select public.admin_set_admin('00000000-0000-0000-0000-0000000000a1',true)) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('T1 cannot set own status directly', $q$ with u as (update public.profiles set status='approved' where id='00000000-0000-0000-0000-0000000000a1' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 cannot set own is_admin directly', $q$ with u as (update public.profiles set is_admin=true where id='00000000-0000-0000-0000-0000000000a1' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 cannot change own role', $q$ with u as (update public.profiles set role='parent' where id='00000000-0000-0000-0000-0000000000a1' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 sees only own profile', $q$ select string_agg(display_name,',') from public.profiles $q$, 'T1');

-- Admin sets up schools
select pg_temp.as_user('00000000-0000-0000-0000-0000000000ad');
select pg_temp.try('ADM adds schools', $q$ with i as (insert into public.schools(name,city) values ('A','x'),('B','x') returning 1) select count(*)::text from i $q$, '2');
select pg_temp.try('ADM sees every adult profile', $q$ select count(*)::text from public.profiles $q$, '5');
select pg_temp.try('ADM cannot remove own admin flag', $q$ with x as (select public.admin_set_admin('00000000-0000-0000-0000-0000000000ad',false)) select count(*)::text from x $q$, 'ERROR');

-- Teachers pick a school, still pending
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 requests school A', $q$ with x as (select public.request_school((select id from public.schools where name='A'))) select count(*)::text from x $q$, '1');
select pg_temp.try('pending T1 cannot create a class', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a1',(select id from public.schools where name='A'),4,1) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('T2 requests school B', $q$ with x as (select public.request_school((select id from public.schools where name='B'))) select count(*)::text from x $q$, '1');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a3');
select pg_temp.try('T3 requests school A', $q$ with x as (select public.request_school((select id from public.schools where name='A'))) select count(*)::text from x $q$, '1');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000ad');
select pg_temp.try('ADM approves T1 and T2', $q$ with x as (select public.admin_set_teacher_status(id,'approved') from public.profiles where display_name in ('T1','T2')) select count(*)::text from x $q$, '2');

-- Approved teachers
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 creates class 4/1 in school A', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a1',(select id from public.schools where name='A'),4,1) returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T1 cannot create the same class twice', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a1',(select id from public.schools where name='A'),4,1) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot create a class in school B', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a1',(select id from public.schools where name='B'),4,2) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot create a class owned by T2', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a2',(select id from public.schools where name='A'),4,3) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('approved T1 cannot move school by self', $q$ with x as (select public.request_school((select id from public.schools where name='B'))) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('T1 adds two students, codes generated', $q$ with i as (insert into public.students(class_id,display_name) select id, n from public.classes, (values ('Dana'),('Noam')) v(n) returning code) select string_agg(length(code)::text,',') from i $q$, '6,6');
select pg_temp.try('T1 cannot choose a student code', $q$ with i as (insert into public.students(class_id,display_name,code) select id,'Z','AAAAAA' from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 sets unlock_all on own class', $q$ with u as (update public.classes set unlock_all=true returning 1) select count(*)::text from u $q$, '1');
select pg_temp.try('T1 switches sound off for own class', $q$ with u as (update public.classes set sound_on=false returning 1) select count(*)::text from u $q$, '1');
select pg_temp.try('T1 cannot change the grade of a class', $q$ with u as (update public.classes set grade=5 returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 cannot add a school', $q$ with i as (insert into public.schools(name) values ('X') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 switches a unit on for own class', $q$ with i as (insert into public.class_units(class_id,unit_id) select id,'he-nouns-grade4' from public.classes returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T1 cannot switch the same unit on twice', $q$ with i as (insert into public.class_units(class_id,unit_id) select id,'he-nouns-grade4' from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot switch on a unit that does not exist', $q$ with i as (insert into public.class_units(class_id,unit_id) select id,'no-such-unit' from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot set unlock_all while switching a unit on', $q$ with i as (insert into public.class_units(class_id,unit_id,unlock_all) select id,'he-nouns-grade4',true from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 sets unlock_all on a class unit', $q$ with u as (update public.class_units set unlock_all=true returning 1) select count(*)::text from u $q$, '1');
select pg_temp.try('T1 cannot point a class unit at another class', $q$ with u as (update public.class_units set class_id=gen_random_uuid() returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 switches a bonus game on for own class', $q$ with i as (insert into public.class_bonus_games(class_id,game_id) select id,'rocket' from public.classes returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T1 cannot switch the same bonus game on twice', $q$ with i as (insert into public.class_bonus_games(class_id,game_id) select id,'rocket' from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot switch on a bonus game with a malformed id', $q$ with i as (insert into public.class_bonus_games(class_id,game_id) select id,'Not A Game' from public.classes returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot change a bonus game row', $q$ with u as (update public.class_bonus_games set game_id='tower' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 cannot call the admin class list', $q$ select count(*)::text from public.admin_list_classes() $q$, 'ERROR');
select pg_temp.try('T1 cannot call the admin student list', $q$ select count(*)::text from public.admin_list_class_students((select id from public.classes)) $q$, 'ERROR');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('T2 creates class 4/1 in school B', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000a2',(select id from public.schools where name='B'),4,1) returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T2 adds a student', $q$ with i as (insert into public.students(class_id,display_name) select id,'Omer' from public.classes returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T2 sees only own class', $q$ select count(*)::text from public.classes $q$, '1');
select pg_temp.try('T2 sees only own students', $q$ select string_agg(display_name,',') from public.students $q$, 'Omer');
select pg_temp.try('T2 cannot add a student to T1 class', $q$ with i as (insert into public.students(class_id,display_name) select id,'Z' from public.list_school_classes((select id from public.schools where name='A')) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T2 sees no class units of T1', $q$ select count(*)::text from public.class_units $q$, '0');
select pg_temp.try('T2 cannot switch a unit on for T1 class', $q$ with i as (insert into public.class_units(class_id,unit_id) select id,'he-nouns-grade4' from public.list_school_classes((select id from public.schools where name='A')) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T2 sees no bonus games of T1', $q$ select count(*)::text from public.class_bonus_games $q$, '0');
select pg_temp.try('T2 cannot switch a bonus game on for T1 class', $q$ with i as (insert into public.class_bonus_games(class_id,game_id) select id,'tower' from public.list_school_classes((select id from public.schools where name='A')) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T2 cannot switch a bonus game off for T1 class', $q$ with d as (delete from public.class_bonus_games returning 1) select count(*)::text from d $q$, '0');
select pg_temp.try('T2 cannot switch sound for a class of T1', $q$ with u as (update public.classes set sound_on=true where teacher_id='00000000-0000-0000-0000-0000000000a1' returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('T2 cannot change a class unit of T1', $q$ with u as (update public.class_units set unlock_all=false returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('T2 cannot switch a unit off for T1 class', $q$ with d as (delete from public.class_units returning 1) select count(*)::text from d $q$, '0');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000a3');
select pg_temp.try('pending T3 sees no classes', $q$ select count(*)::text from public.classes $q$, '0');
select pg_temp.try('pending T3 sees no students', $q$ select count(*)::text from public.students $q$, '0');
select pg_temp.try('pending T3 sees no class units', $q$ select count(*)::text from public.class_units $q$, '0');
select pg_temp.try('pending T3 sees no bonus games', $q$ select count(*)::text from public.class_bonus_games $q$, '0');

reset role;
create temp table ids on commit drop as select s.id, s.display_name, s.code, s.class_id from public.students s;
grant select on ids to authenticated, anon;
insert into public.parent_links (parent_id, student_id) select '00000000-0000-0000-0000-0000000000c1', id from ids where display_name='Dana';

-- Signed out: the login pickers and nothing else
select set_config('request.jwt.claims','{"role":"anon"}',true), set_config('role','anon',true);
select pg_temp.try('anon lists schools', $q$ select count(*)::text from public.schools $q$, '2');
select pg_temp.try('anon lists the classes of a school', $q$ select string_agg(grade||'/'||class_number,',') from public.list_school_classes((select id from public.schools where name='A')) $q$, '4/1');
select pg_temp.try('anon cannot read the classes table', $q$ select count(*)::text from public.classes $q$, '0');
select pg_temp.try('anon cannot read students', $q$ select count(*)::text from public.students $q$, 'ERROR');
select pg_temp.try('anon cannot read class units', $q$ select count(*)::text from public.class_units $q$, 'ERROR');
select pg_temp.try('anon cannot read bonus games', $q$ select count(*)::text from public.class_bonus_games $q$, 'ERROR');
select pg_temp.try('anon cannot call the admin class list', $q$ select count(*)::text from public.admin_list_classes() $q$, 'ERROR');
select pg_temp.try('anon cannot call the admin student list', $q$ select count(*)::text from public.admin_list_class_students((select class_id from ids limit 1)) $q$, 'ERROR');
select pg_temp.try('anon cannot read profiles', $q$ select count(*)::text from public.profiles $q$, '0');
select pg_temp.try('anon cannot call claim_student', $q$ select public.claim_student((select class_id from ids limit 1),'AAAAAA')::text $q$, 'ERROR');
select pg_temp.try('anon cannot call is_teacher_of', $q$ select public.is_teacher_of((select id from ids limit 1))::text $q$, 'ERROR');
select pg_temp.try('anon cannot add a school', $q$ with i as (insert into public.schools(name) values ('X') returning 1) select count(*)::text from i $q$, 'ERROR');

-- Students
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.try('S1 before the code sees no students', $q$ select count(*)::text from public.students $q$, '0');
select pg_temp.try('S1 before the code sees no classes', $q$ select count(*)::text from public.classes $q$, '0');
select pg_temp.try('S1 before the code sees no class units', $q$ select count(*)::text from public.class_units $q$, '0');
select pg_temp.try('S1 before the code sees no bonus games', $q$ select count(*)::text from public.class_bonus_games $q$, '0');
select pg_temp.try('S1 before the code cannot insert an attempt', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) select id,'he-nouns-grade4','isnoun',0,80,8,10 from ids where display_name='Dana' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot link a session directly', $q$ with i as (insert into public.student_sessions(auth_user_id,student_id) select '00000000-0000-0000-0000-0000000000b1', id from ids where display_name='Dana' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 wrong code', $q$ select public.claim_student((select class_id from ids where display_name='Dana'),'ZZZZZZ')->>'error' $q$, 'bad_code');
select pg_temp.try('S1 right code for another class is refused', $q$ select public.claim_student((select class_id from ids where display_name='Omer'),(select code from ids where display_name='Dana'))->>'error' $q$, 'bad_code');
select pg_temp.try('S1 signs in as Dana (lowercase, spaced code)', $q$ select (public.claim_student(class_id, lower(substr(code,1,3))||' '||substr(code,4)) ? 'student_id')::text from ids where display_name='Dana' $q$, 'true');
select pg_temp.try('S1 sees only own student row', $q$ select string_agg(display_name,',') from public.students $q$, 'Dana');
select pg_temp.try('S1 sees own class only', $q$ select string_agg(grade||'/'||class_number,',') from public.classes $q$, '4/1');
select pg_temp.try('S1 inserts own attempt', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) select id,'he-nouns-grade4','isnoun',0,80,8,10 from ids where display_name='Dana' returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('S1 cannot insert an attempt for Noam', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) select id,'he-nouns-grade4','isnoun',0,80,8,10 from ids where display_name='Noam' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot update an attempt', $q$ with u as (update public.attempts set score=100 returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot delete an attempt', $q$ with u as (delete from public.attempts returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot flip unlock_all', $q$ with u as (update public.classes set unlock_all=false returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 reads the sound setting of own class', $q$ select string_agg(sound_on::text, ',') from public.classes $q$, 'false');
select pg_temp.try('S1 cannot switch sound on', $q$ with u as (update public.classes set sound_on=true returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 sees the units of own class', $q$ select string_agg(unit_id||':'||unlock_all, ',') from public.class_units $q$, 'he-nouns-grade4:true');
select pg_temp.try('S1 cannot flip a unit''s unlock_all', $q$ with u as (update public.class_units set unlock_all=false returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot switch a unit off', $q$ with d as (delete from public.class_units returning 1) select count(*)::text from d $q$, '0');
select pg_temp.try('S1 cannot switch a unit on', $q$ with i as (insert into public.class_units(class_id,unit_id) select class_id,'he-nouns-grade4' from ids where display_name='Omer' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 sees the bonus games of own class', $q$ select string_agg(game_id, ',') from public.class_bonus_games $q$, 'rocket');
select pg_temp.try('S1 cannot switch a bonus game on', $q$ with i as (insert into public.class_bonus_games(class_id,game_id) select class_id,'tower' from ids where display_name='Dana' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot switch a bonus game off', $q$ with d as (delete from public.class_bonus_games returning 1) select count(*)::text from d $q$, '0');
select pg_temp.try('S1 cannot call the admin class list', $q$ select count(*)::text from public.admin_list_classes() $q$, 'ERROR');
select pg_temp.try('S1 cannot call the admin student list', $q$ select count(*)::text from public.admin_list_class_students((select class_id from ids where display_name='Dana')) $q$, 'ERROR');
select pg_temp.try('S1 cannot rename self', $q$ with u as (update public.students set display_name='x' returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot add a student', $q$ with i as (insert into public.students(class_id,display_name) select class_id,'Z' from ids limit 1 returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot read profiles', $q$ select count(*)::text from public.profiles $q$, '0');
select pg_temp.try('S1 cannot read the wrong-code log', $q$ select count(*)::text from public.claim_failures $q$, 'ERROR');
select pg_temp.try('S1 reads units', $q$ select string_agg(id, ',' order by id collate "C") from public.units $q$, 'he-adjectives-grade4,he-ben-gurion-day-grade4,he-building4-grade4,he-building5-grade4,he-connectives-grade4,he-fact-opinion-grade4,he-family-day-grade4,he-gender-number-grade4,he-hanukkah-grade4,he-hebrew-day-grade4,he-holocaust-day-grade4,he-homonyms-grade4,he-idioms-grade4,he-independence-day-grade4,he-jerusalem-day-grade4,he-lag-baomer-grade4,he-memorial-day-grade4,he-nouns-grade4,he-numbers-grade4,he-persons-tenses-grade4,he-pesach-grade4,he-punctuation-grade4,he-purim-grade4,he-rabin-day-grade4,he-referents-grade4,he-road-safety-grade4,he-roots-grade4,he-rosh-hashana-grade4,he-shavuot-grade4,he-simchat-torah-grade4,he-space-week-grade4,he-sukkot-grade4,he-synonyms-grade4,he-tnufa-grade4,he-tu-bishvat-grade4,he-yom-kippur-grade4');
select pg_temp.try('S1 cannot write units', $q$ with i as (insert into public.units(id,subject) values ('x','y') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot write entitlements', $q$ with i as (insert into public.entitlements(class_id,feature) select class_id,'x' from ids limit 1 returning 1) select count(*)::text from i $q$, 'ERROR');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000b2');
select pg_temp.try('S2 signs in as Omer', $q$ select (public.claim_student(class_id, code) ? 'student_id')::text from ids where display_name='Omer' $q$, 'true');
select pg_temp.try('S2 sees no attempts of Dana', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('S2 sees only own student row', $q$ select string_agg(display_name,',') from public.students $q$, 'Omer');
select pg_temp.try('S2 sees no units: none are on for own class, and not T1''s', $q$ select count(*)::text from public.class_units $q$, '0');

-- The same child on a second device
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b3');
select pg_temp.try('second device signs in as Dana', $q$ select (public.claim_student(class_id, code) ? 'student_id')::text from ids where display_name='Dana' $q$, 'true');
select pg_temp.try('second device sees the attempt from the first', $q$ select count(*)::text from public.attempts $q$, '1');

-- Guessing is slowed down
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b4');
select pg_temp.try('five wrong codes', $q$ select count(*)::text from generate_series(1,5) g, lateral (select public.claim_student((select class_id from ids where display_name='Omer'),'ZZZZZ'||g) c) x where x.c->>'error'='bad_code' $q$, '5');
select pg_temp.try('then even the right code is refused for a while', $q$ select public.claim_student(class_id, code)->>'error' from ids where display_name='Omer' $q$, 'too_many_attempts');

-- Parent
select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1');
select pg_temp.try('linked parent sees the child''s attempts', $q$ select count(*)::text from public.attempts $q$, '1');
select pg_temp.try('linked parent sees only the linked child', $q$ select string_agg(display_name,',') from public.students $q$, 'Dana');
select pg_temp.try('parent cannot self-link', $q$ with i as (insert into public.parent_links select '00000000-0000-0000-0000-0000000000c1', id from ids where display_name='Omer' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('parent cannot create a class', $q$ with i as (insert into public.classes(teacher_id,school_id,grade,class_number) values ('00000000-0000-0000-0000-0000000000c1',(select id from public.schools where name='A'),6,1) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('parent cannot request a school', $q$ with x as (select public.request_school((select id from public.schools where name='A'))) select count(*)::text from x $q$, 'ERROR');

-- Teachers again, now that students have played
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('T2 sees no attempts', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('T2 cannot regenerate Dana''s code', $q$ select public.regenerate_student_code((select id from ids where display_name='Dana')) $q$, 'ERROR');
select pg_temp.try('T2 cannot remove Dana', $q$ with d as (delete from public.students where id=(select id from ids where display_name='Dana') returning 1) select count(*)::text from d $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 sees Dana''s attempt', $q$ select count(*)::text from public.attempts $q$, '1');
select pg_temp.try('T1 cannot insert an attempt', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) select id,'he-nouns-grade4','isnoun',0,80,8,10 from ids where display_name='Dana' returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot sign in as a student', $q$ select public.claim_student(class_id, code)::text from ids where display_name='Dana' $q$, 'ERROR');
select pg_temp.try('T1 renames a student', $q$ with u as (update public.students set display_name='Noam B' where display_name='Noam' returning 1) select count(*)::text from u $q$, '1');
select pg_temp.try('T1 removes a student', $q$ with d as (delete from public.students where display_name='Noam B' returning 1) select count(*)::text from d $q$, '1');
select pg_temp.try('T1 regenerates Dana''s code', $q$ select (public.regenerate_student_code(id) <> code)::text from ids where display_name='Dana' $q$, 'true');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.try('after a new code the old devices are signed out', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('the old code no longer works', $q$ select public.claim_student(class_id, code)->>'error' from ids where display_name='Dana' $q$, 'bad_code');

-- Admin
select pg_temp.as_user('00000000-0000-0000-0000-0000000000ad');
select pg_temp.try('ADM sees every class', $q$ select count(*)::text from public.classes $q$, '2');
select pg_temp.try('ADM does not see students', $q$ select count(*)::text from public.students $q$, '0');
select pg_temp.try('ADM lists every class with its student count', $q$ select string_agg(grade||'/'||class_number||':'||student_count, ',') from public.admin_list_classes() $q$, '4/1:1,4/1:1');
select pg_temp.try('ADM lists the names in a class', $q$ select string_agg(display_name, ',') from public.admin_list_class_students((select class_id from ids where display_name='Dana')) $q$, 'Dana');
select pg_temp.try('the admin student list returns id and name only', $q$ select array_to_string(proargnames, ',') from pg_proc where proname = 'admin_list_class_students' $q$, 'p_class,id,display_name');
select pg_temp.try('ADM does not see class units', $q$ select count(*)::text from public.class_units $q$, '0');
select pg_temp.try('ADM does not see bonus games', $q$ select count(*)::text from public.class_bonus_games $q$, '0');
select pg_temp.try('ADM does not see attempts', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('ADM rejects T1', $q$ with x as (select public.admin_set_teacher_status('00000000-0000-0000-0000-0000000000a1','rejected')) select count(*)::text from x $q$, '1');
select pg_temp.try('ADM makes T2 an admin', $q$ with x as (select public.admin_set_admin('00000000-0000-0000-0000-0000000000a2',true)) select count(*)::text from x $q$, '1');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('rejected T1 sees no students', $q$ select count(*)::text from public.students $q$, '0');
select pg_temp.try('rejected T1 sees no attempts', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('rejected T1 sees no class units', $q$ select count(*)::text from public.class_units $q$, '0');
select pg_temp.try('rejected T1 sees no bonus games', $q$ select count(*)::text from public.class_bonus_games $q$, '0');
select pg_temp.try('rejected T1 cannot switch a bonus game off', $q$ with d as (delete from public.class_bonus_games returning 1) select count(*)::text from d $q$, '0');
select pg_temp.try('rejected T1 cannot change a class unit', $q$ with u as (update public.class_units set unlock_all=false returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('rejected T1 cannot change unlock_all', $q$ with u as (update public.classes set unlock_all=false returning 1) select count(*)::text from u $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('new admin T2 adds a school', $q$ with i as (insert into public.schools(name) values ('C') returning 1) select count(*)::text from i $q$, '1');

-- School requests: a teacher asks for a school that is not listed; an admin adds it or declines
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a3');
select pg_temp.try('T3 cannot request a school that is already listed', $q$ with x as (select public.request_new_school('A','x')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('T3 cannot request a school with no name', $q$ with x as (select public.request_new_school('   ','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('pending T3 requests a new school', $q$ with x as (select public.request_new_school('D','')) select count(*)::text from x $q$, '1');
select pg_temp.try('requesting a new school clears the chosen one', $q$ select coalesce(school_id::text,'none') from public.profiles $q$, 'none');
select pg_temp.try('T3 asks again', $q$ with x as (select public.request_new_school('  D   school ',' Haifa ')) select count(*)::text from x $q$, '1');
select pg_temp.try('asking again replaces the request, spaces tidied', $q$ select count(*)||':'||max(name)||':'||max(city)||':'||max(status) from public.school_requests $q$, '1:D school:Haifa:pending');
select pg_temp.try('T3 cannot write a request directly', $q$ with i as (insert into public.school_requests(teacher_id,name) values ('00000000-0000-0000-0000-0000000000a3','Z') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T3 cannot change a request directly', $q$ with u as (update public.school_requests set name='Z' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T3 cannot approve own request', $q$ with x as (select public.admin_approve_school_request('00000000-0000-0000-0000-0000000000a3',null,'D','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('T3 cannot reject a request', $q$ with x as (select public.admin_reject_school_request('00000000-0000-0000-0000-0000000000a3')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('rejected T1 requests a new school', $q$ with x as (select public.request_new_school('E','')) select count(*)::text from x $q$, '1');
select pg_temp.try('asking for a school sends a rejected teacher back to pending', $q$ select status::text from public.profiles $q$, 'pending');
select pg_temp.try('T1 sees only own request', $q$ select string_agg(name,',') from public.school_requests $q$, 'E');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('an approved teacher with a school cannot request a new school', $q$ with x as (select public.request_new_school('F','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('admin sees every request', $q$ select count(*)::text from public.school_requests $q$, '2');
select pg_temp.try('admin cannot change a request directly', $q$ with u as (update public.school_requests set status='rejected' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('admin declines T1''s request', $q$ with x as (select public.admin_reject_school_request('00000000-0000-0000-0000-0000000000a1')) select count(*)::text from x $q$, '1');
select pg_temp.try('admin approves T3''s request with a corrected name', $q$ select (public.admin_approve_school_request('00000000-0000-0000-0000-0000000000a3',null,'D School','Haifa') is not null)::text $q$, 'true');
select pg_temp.try('approving added the school', $q$ select count(*)::text from public.schools where name='D School' and city='Haifa' $q$, '1');
select pg_temp.try('an approved request cannot be approved again', $q$ select public.admin_approve_school_request('00000000-0000-0000-0000-0000000000a3',null,'D School','Haifa')::text $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a3');
select pg_temp.try('T3 has the new school and is still pending', $q$ select s.name||':'||p.status from public.profiles p join public.schools s on s.id = p.school_id $q$, 'D School:pending');
select pg_temp.try('the approved request is gone', $q$ select count(*)::text from public.school_requests $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 sees that the request was declined', $q$ select status from public.school_requests $q$, 'rejected');
select pg_temp.try('T1 chooses a listed school', $q$ with x as (select public.request_school((select id from public.schools where name='A'))) select count(*)::text from x $q$, '1');
select pg_temp.try('choosing a listed school withdraws the request', $q$ select count(*)::text from public.school_requests $q$, '0');
select pg_temp.try('T1 asks for a school under a misspelt name', $q$ with x as (select public.request_new_school('A.','x')) select count(*)::text from x $q$, '1');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('admin points the request at the listed school', $q$ select (public.admin_approve_school_request('00000000-0000-0000-0000-0000000000a1',(select id from public.schools where name='A'),'','') = (select id from public.schools where name='A'))::text $q$, 'true');
select pg_temp.try('no duplicate school was added', $q$ select count(*)::text from public.schools where name like 'A%' $q$, '1');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1');
select pg_temp.try('parent cannot request a new school', $q$ with x as (select public.request_new_school('G','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('parent sees no school requests', $q$ select count(*)::text from public.school_requests $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b2');
select pg_temp.try('a student cannot request a new school', $q$ with x as (select public.request_new_school('G','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.try('a student sees no school requests', $q$ select count(*)::text from public.school_requests $q$, '0');
select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('role', 'anon', true);
select pg_temp.try('signed out cannot read school requests', $q$ select count(*)::text from public.school_requests $q$, 'ERROR');
select pg_temp.try('signed out cannot request a new school', $q$ with x as (select public.request_new_school('G','')) select count(*)::text from x $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');

-- Audit log: written by triggers, read by admins, changed by nobody (T2 is an admin by now)
select pg_temp.try('admin reads the audit log', $q$ select (count(*) > 0)::text from public.audit_log $q$, 'true');
select pg_temp.try('approval and rejection are logged with the admin who did them', $q$ select count(*)::text from public.audit_log where action='teacher_status_changed' and target_id='00000000-0000-0000-0000-0000000000a1' and actor_id='00000000-0000-0000-0000-0000000000ad' $q$, '2');
select pg_temp.try('granting admin is logged', $q$ select count(*)::text from public.audit_log where action='admin_granted' and target_id='00000000-0000-0000-0000-0000000000a2' $q$, '1');
select pg_temp.try('the first admin, set by hand, is logged with no actor', $q$ select count(*)::text from public.audit_log where action='admin_granted' and target_id='00000000-0000-0000-0000-0000000000ad' and actor_id is null $q$, '1');
select pg_temp.try('a new code is logged with the teacher who issued it', $q$ select count(*)::text from public.audit_log where action='student_code_changed' and actor_id='00000000-0000-0000-0000-0000000000a1' $q$, '1');
select pg_temp.try('adding students, classes and schools is logged', $q$ select count(distinct action)::text from public.audit_log where action in ('student_added','class_added','school_added') $q$, '3');
select pg_temp.try('the log holds no child name and no code', $q$ select count(*)::text from public.audit_log l where l.details::text like '%Dana%' or l.details::text like '%Noam%' or l.details ? 'code' or l.details ? 'display_name' $q$, '0');
select pg_temp.try('an admin cannot write to the log', $q$ insert into public.audit_log(action,target_table) values ('x','x') $q$, 'ERROR');
select pg_temp.try('an admin cannot delete from the log', $q$ delete from public.audit_log $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a3');
select pg_temp.try('a teacher does not see the audit log', $q$ select count(*)::text from public.audit_log $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.try('a student does not see the audit log', $q$ select count(*)::text from public.audit_log $q$, '0');
select set_config('request.jwt.claims', '{"role":"anon"}', true), set_config('role', 'anon', true);
select pg_temp.try('signed out cannot read the audit log', $q$ select count(*)::text from public.audit_log $q$, 'ERROR');

reset role;
select pg_temp.try('even the database owner cannot delete from the log', $q$ delete from public.audit_log $q$, 'ERROR');
select pg_temp.try('even the database owner cannot change the log', $q$ update public.audit_log set action='x' $q$, 'ERROR');
do $$
declare v_fails text; v_n int;
begin
  select count(*), string_agg(n||' | '||test||' | '||left(got,70)||' | '||want, E'\n' order by n)
    filter (where not case when want='ERROR' then got like 'ERROR%' else got = want end)
  into v_n, v_fails from r;
  if v_fails is null then
    raise exception 'ALL % CHECKS PASSED', v_n;
  end if;
  raise exception E'FAILED\n%', v_fails;
end $$;

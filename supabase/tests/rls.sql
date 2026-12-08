-- RLS checks. Run the whole file in the Supabase SQL editor (or psql) as one script.
-- It creates fixture users, acts as each role, and ends by RAISING the results, which aborts the
-- transaction: nothing it creates is kept. Read the error text: every line is
--   n | test | got | want
-- and passes when "got" matches "want" ("ERROR" means any error is the expected outcome).
begin;
create temp table r (n int generated always as identity, test text, got text, want text) on commit drop;
grant all on r to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, is_anonymous, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','t1@example.test',false,'{"display_name":"T1","role":"teacher"}'),
 ('00000000-0000-0000-0000-0000000000a2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','t2@example.test',false,'{"display_name":"T2","role":"student"}'),
 ('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated',null,true,'{}'),
 ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','p1@example.test',false,'{"display_name":"P1","role":"parent"}');
insert into r(test,got,want) select 'trigger: metadata role=student becomes teacher', role::text, 'teacher' from public.profiles where id='00000000-0000-0000-0000-0000000000a2';
insert into r(test,got,want) select 'trigger: anonymous user gets no profile', count(*)::text, '0' from public.profiles where id in ('00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-0000000000b2');

create function pg_temp.as_user(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true), set_config('role','authenticated',true);
$$;
create function pg_temp.try(label text, q text, want text) returns void language plpgsql as $$
declare g text;
begin
  begin execute q into g; exception when others then g := 'ERROR: '||sqlerrm; end;
  insert into r(test,got,want) values (label, coalesce(g,'null'), want);
end $$;

-- Teachers
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 creates class', $q$ with i as (insert into public.classes(name,teacher_id) values ('c1','00000000-0000-0000-0000-0000000000a1') returning join_code) select (length(join_code)=6)::text from i $q$, 'true');
select pg_temp.try('T1 cannot create class owned by T2', $q$ with i as (insert into public.classes(name,teacher_id) values ('x','00000000-0000-0000-0000-0000000000a2') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 cannot change own role', $q$ with u as (update public.profiles set role='student' where id='00000000-0000-0000-0000-0000000000a1' returning 1) select count(*)::text from u $q$, 'ERROR');
select pg_temp.try('T1 cannot join_class as a student', $q$ select (public.join_class((select join_code from public.classes limit 1),'x')).name $q$, 'ERROR');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('T2 creates class', $q$ with i as (insert into public.classes(name,teacher_id) values ('c2','00000000-0000-0000-0000-0000000000a2') returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('T2 sees only own class', $q$ select string_agg(name,',') from public.classes $q$, 'c2');

-- Students
reset role;
create temp table codes on commit drop as select name, join_code from public.classes;
grant select on codes to authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.try('S1 before joining sees no classes', $q$ select count(*)::text from public.classes $q$, '0');
select pg_temp.try('S1 cannot insert attempt before joining', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) values ('00000000-0000-0000-0000-0000000000b1','he-nouns-grade4','isnoun',0,80,8,10) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 bad code', $q$ select (public.join_class('ZZZZZZ','Dana')).name $q$, 'ERROR: class_not_found');
select pg_temp.try('S1 joins c1 (lowercase, spaced code)', $q$ select (public.join_class((select lower(substr(join_code,1,3))||' '||substr(join_code,4) from codes where name='c1'),'  Dana   K ')).name $q$, 'c1');
select pg_temp.try('S1 profile is student, name normalised', $q$ select role||':'||display_name from public.profiles where id='00000000-0000-0000-0000-0000000000b1' $q$, 'student:Dana K');
select pg_temp.try('S1 inserts own attempt', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) values ('00000000-0000-0000-0000-0000000000b1','he-nouns-grade4','isnoun',0,80,8,10) returning 1) select count(*)::text from i $q$, '1');
select pg_temp.try('S1 cannot insert attempt for S2', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) values ('00000000-0000-0000-0000-0000000000b2','he-nouns-grade4','isnoun',0,80,8,10) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 cannot update attempt', $q$ with u as (update public.attempts set score=100 returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot delete attempt', $q$ with u as (delete from public.attempts returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 sees own class only', $q$ select string_agg(name,',') from public.classes $q$, 'c1');
select pg_temp.try('S1 cannot flip unlock_all', $q$ with u as (update public.classes set unlock_all=true returning 1) select count(*)::text from u $q$, '0');
select pg_temp.try('S1 cannot enrol directly', $q$ with i as (insert into public.enrolments(class_id,student_id) values (gen_random_uuid(),'00000000-0000-0000-0000-0000000000b1') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('S1 reads units', $q$ select count(*)::text from public.units $q$, '1');
select pg_temp.try('S1 cannot write units', $q$ with i as (insert into public.units(id,subject) values ('x','y') returning 1) select count(*)::text from i $q$, 'ERROR');

select pg_temp.as_user('00000000-0000-0000-0000-0000000000b2');
select pg_temp.try('S2 joins c2', $q$ select (public.join_class((select join_code from codes where name='c2'),'Noam')).name $q$, 'c2');
select pg_temp.try('S2 sees no attempts of S1', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('S2 sees only own profile', $q$ select string_agg(display_name,',') from public.profiles $q$, 'Noam');
select pg_temp.try('S2 sees only own enrolment', $q$ select count(*)::text from public.enrolments $q$, '1');

-- Teachers again, now that students exist
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select pg_temp.try('T1 sees own + own student profiles', $q$ select string_agg(display_name,',' order by display_name) from public.profiles $q$, 'Dana K,T1');
select pg_temp.try('T1 sees S1 attempt', $q$ select count(*)::text from public.attempts $q$, '1');
select pg_temp.try('T1 cannot insert attempt', $q$ with i as (insert into public.attempts(student_id,unit_id,activity_id,level,score,correct,total) values ('00000000-0000-0000-0000-0000000000a1','he-nouns-grade4','isnoun',0,80,8,10) returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('T1 roster: 1 enrolment', $q$ select count(*)::text from public.enrolments $q$, '1');
select pg_temp.try('T1 cannot rename student', $q$ with u as (update public.profiles set display_name='x' where id='00000000-0000-0000-0000-0000000000b1' returning 1) select count(*)::text from u $q$, '0');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a2');
select pg_temp.try('T2 sees no attempts', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('T2 cannot remove S1 from c1', $q$ with d as (delete from public.enrolments where student_id='00000000-0000-0000-0000-0000000000b1' returning 1) select count(*)::text from d $q$, '0');

-- Parent with no link
select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1');
select pg_temp.try('Parent without link sees no attempts', $q$ select count(*)::text from public.attempts $q$, '0');
select pg_temp.try('Parent cannot self-link', $q$ with i as (insert into public.parent_links values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000b1') returning 1) select count(*)::text from i $q$, 'ERROR');
select pg_temp.try('Parent cannot create class', $q$ with i as (insert into public.classes(name,teacher_id) values ('p','00000000-0000-0000-0000-0000000000c1') returning 1) select count(*)::text from i $q$, 'ERROR');

-- Signed out
select set_config('request.jwt.claims','{"role":"anon"}',true), set_config('role','anon',true);
select pg_temp.try('anon cannot read classes', $q$ select count(*)::text from public.classes $q$, '0');
select pg_temp.try('anon cannot call join_class', $q$ select (public.join_class('AAAAAA','x')).name $q$, 'ERROR');
select pg_temp.try('anon cannot call is_teacher_of', $q$ select public.is_teacher_of('00000000-0000-0000-0000-0000000000b1')::text $q$, 'ERROR');

reset role;
do $$ begin raise exception E'RESULTS\n%', (select string_agg(n||' | '||test||' | '||left(got,60)||' | '||want, E'\n' order by n) from r); end $$;

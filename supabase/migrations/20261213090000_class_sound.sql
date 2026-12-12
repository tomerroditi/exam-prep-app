-- A teacher can silence the rewards for a whole class: no sound, no vibration, and no mute button
-- for its students (docs/adr/0003). Sound is on by default.
--
-- The classes_update policy already limits changes to the class's own approved teacher, and
-- classes_select already lets an enrolled student read their class, so the column needs only its
-- own column grant: a client still cannot change grade, number, school or teacher.
alter table public.classes add column sound_on boolean not null default true;
grant update (sound_on) on public.classes to authenticated;

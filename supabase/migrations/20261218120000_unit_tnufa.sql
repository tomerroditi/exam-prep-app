-- The Tnufa exam bank (מאגר מבחני תנופה), grade 4: the author's twelve practice exams for the
-- national Tnufa reading test, a timed simulation, a language section per exam and a practice
-- plan. Its subject is the Tnufa tests (מבחני תנופה).
-- The unit itself is code (src/units/tnufa, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-tnufa-grade4', 'tnufa', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-tnufa-grade4', 'he', 'מאגר מבחני תנופה', 'שנים עשר מבחנים, מבחן סימולציה ותוכנית תרגול');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-tnufa-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

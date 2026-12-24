-- Expressions, idioms and proverbs (ביטויים, ניבים ופתגמים), grade 4 Hebrew: the author's
-- three-level unit with her lesson, question kinds and games.
-- The unit itself is code (src/units/idioms, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-idioms-grade4', 'hebrew-language', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-idioms-grade4', 'he', 'ביטויים, ניבים ופתגמים', 'לא כל מה שכתוב קרה באמת!');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-idioms-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

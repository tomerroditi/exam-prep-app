-- Roots and word families (שורשים ומשפחות מילים), grade 4 Hebrew: the author's three-level unit
-- with her lesson, question kinds and games.
-- The unit itself is code (src/units/roots, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-roots-grade4', 'hebrew-language', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-roots-grade4', 'he', 'שורשים ומשפחות מילים', 'שלוש אותיות, משפחה שלמה של מילים');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-roots-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

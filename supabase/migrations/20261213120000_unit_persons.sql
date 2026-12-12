-- The third unit: Hebrew persons, tenses and the imperative (גופים, זמנים וציווי), grade 4.
-- The unit itself is code (src/units/persons, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-persons-tenses-grade4', 'hebrew-language', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-persons-tenses-grade4', 'he', 'גופים, זמנים וציווי', 'מי עושה? מתי? ואיך מבקשים?');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-persons-tenses-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

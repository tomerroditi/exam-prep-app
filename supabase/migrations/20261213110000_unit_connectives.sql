-- The second unit: Hebrew connectives (מילות קישור), grade 4. The unit itself is code
-- (src/units/connectives, docs/adr/0001); attempts and class units point at this row.
-- No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-connectives-grade4', 'hebrew-language', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-connectives-grade4', 'he', 'מילות קישור', 'מילים שמחברות בין משפטים ובין רעיונות');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-connectives-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

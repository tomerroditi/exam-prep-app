-- The sixth unit: building 4 (בניין 4: היכרות עם יורם טהרלב), grade 4. Four floors of
-- language, reading strategies, reading comprehension and writing, in the learning buildings
-- (קומות) next to building 5.
-- The unit itself is code (src/units/building4, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-building4-grade4', 'buildings', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-building4-grade4', 'he', 'בניין 4: היכרות עם יורם טהרלב', 'ארבע קומות של לשון, אסטרטגיות, הבנת הנקרא וכתיבה');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-building4-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

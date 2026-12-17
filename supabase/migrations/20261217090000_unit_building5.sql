-- The fifth unit: building 5 (בניין 5: מטיילים עם יורם טהרלב), grade 4. Four floors of
-- language, reading strategies, reading comprehension and writing. Its subject is the
-- learning buildings (קומות), shown to students next to Hebrew.
-- The unit itself is code (src/units/building5, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-building5-grade4', 'buildings', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-building5-grade4', 'he', 'בניין 5: מטיילים עם יורם טהרלב', 'ארבע קומות של לשון, אסטרטגיות, הבנת הנקרא וכתיבה');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-building5-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

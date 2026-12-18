-- The seventh unit: the Hanukkah building (בניין חנוכה — יחידת חגים), grade 4. Four floors of
-- language, reading strategies, reading comprehension and writing, all on Hanukkah. Its subject
-- is the holidays of the school year (חגים ומועדים).
-- The unit itself is code (src/units/hanukkah, docs/adr/0001); attempts and class units point at
-- this row. No access rule changes: `units` stays read-only for everyone signed in.
-- Additive only.

insert into public.units (id, subject, grade, default_locale) values ('he-hanukkah-grade4', 'holidays', 4, 'he');
insert into public.unit_translations (unit_id, locale, title, description)
values ('he-hanukkah-grade4', 'he', 'בניין חנוכה — יחידת חגים', 'ארבע קומות של לשון, אסטרטגיות, הבנת הנקרא וכתיבה — והפעם הכול על חנוכה!');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before the unit was, so they get it now; their teacher can switch it off.
insert into public.class_units (class_id, unit_id)
select c.id, 'he-hanukkah-grade4' from public.classes c where c.grade = 4
on conflict do nothing;

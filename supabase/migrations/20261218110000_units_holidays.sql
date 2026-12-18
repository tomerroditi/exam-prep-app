-- The holiday units (חגים ומועדים) after Hanukkah, grade 4, in the order of the author's site: one
-- building per holiday, each with four floors of language, reading strategies, reading
-- comprehension and writing. The units themselves are code (src/units/holidays, docs/adr/0001);
-- attempts and class units point at these rows. No access rule changes. Additive only.

insert into public.units (id, subject, grade, default_locale) values
  ('he-hebrew-day-grade4', 'holidays', 4, 'he'),
  ('he-space-week-grade4', 'holidays', 4, 'he'),
  ('he-tu-bishvat-grade4', 'holidays', 4, 'he'),
  ('he-family-day-grade4', 'holidays', 4, 'he'),
  ('he-purim-grade4', 'holidays', 4, 'he'),
  ('he-pesach-grade4', 'holidays', 4, 'he'),
  ('he-holocaust-day-grade4', 'holidays', 4, 'he'),
  ('he-memorial-day-grade4', 'holidays', 4, 'he'),
  ('he-independence-day-grade4', 'holidays', 4, 'he'),
  ('he-lag-baomer-grade4', 'holidays', 4, 'he'),
  ('he-jerusalem-day-grade4', 'holidays', 4, 'he'),
  ('he-shavuot-grade4', 'holidays', 4, 'he'),
  ('he-rosh-hashana-grade4', 'holidays', 4, 'he'),
  ('he-yom-kippur-grade4', 'holidays', 4, 'he'),
  ('he-sukkot-grade4', 'holidays', 4, 'he'),
  ('he-simchat-torah-grade4', 'holidays', 4, 'he'),
  ('he-rabin-day-grade4', 'holidays', 4, 'he'),
  ('he-road-safety-grade4', 'holidays', 4, 'he'),
  ('he-ben-gurion-day-grade4', 'holidays', 4, 'he');

insert into public.unit_translations (unit_id, locale, title, description) values
  ('he-hebrew-day-grade4', 'he', 'יום השפה העברית — עברית בכל החושים', 'כיתה ד׳ • כ״א בטבת • יום חמישי, 31 בדצמבר 2026'),
  ('he-space-week-grade4', 'he', 'שבוע החלל הישראלי — ממריאים לדעת', 'כיתה ד׳ • יום ראשון 24 עד יום חמישי 28 בינואר 2027'),
  ('he-tu-bishvat-grade4', 'he', 'ט״ו בשבט — ראש השנה לאילנות', 'כיתה ד׳ • שבת 23 בינואר 2027, ט״ו בשבט תשפ״ז'),
  ('he-family-day-grade4', 'he', 'יום המשפחה — כולם ביחד', 'כיתה ד׳ • יום ראשון 7 בפברואר 2027, ל׳ בשבט תשפ״ז'),
  ('he-purim-grade4', 'he', 'פורים — נהפוך הוא', 'כיתה ד׳ • יום שלישי 23 במרץ 2027, י״ד באדר ב׳ תשפ״ז'),
  ('he-pesach-grade4', 'he', 'פסח — חג החירות', 'כיתה ד׳ • יום חמישי 22 באפריל 2027, ט״ו בניסן תשפ״ז'),
  ('he-holocaust-day-grade4', 'he', 'יום הזיכרון לשואה ולגבורה', 'כיתה ד׳ • יום שלישי 4 במאי 2027, כ״ז בניסן תשפ״ז'),
  ('he-memorial-day-grade4', 'he', 'יום הזיכרון לחללי מערכות ישראל', 'כיתה ד׳ • יום שלישי 11 במאי 2027, ד׳ באייר תשפ״ז'),
  ('he-independence-day-grade4', 'he', 'יום העצמאות', 'כיתה ד׳ • יום רביעי 12 במאי 2027, ה׳ באייר תשפ״ז'),
  ('he-lag-baomer-grade4', 'he', 'ל״ג בעומר', 'כיתה ד׳ • יום שלישי 25 במאי 2027, י״ח באייר תשפ״ז'),
  ('he-jerusalem-day-grade4', 'he', 'יום ירושלים', 'כיתה ד׳ • יום שישי 4 ביוני 2027, כ״ח באייר תשפ״ז'),
  ('he-shavuot-grade4', 'he', 'שבועות', 'כיתה ד׳ • יום שישי 11 ביוני 2027, ו׳ בסיוון תשפ״ז'),
  ('he-rosh-hashana-grade4', 'he', 'ראש השנה', 'כיתה ד׳ • שבת 2 באוקטובר 2027, א׳ בתשרי תשפ״ח'),
  ('he-yom-kippur-grade4', 'he', 'יום הכיפורים', 'כיתה ד׳ • יום שני 11 באוקטובר 2027, י׳ בתשרי תשפ״ח'),
  ('he-sukkot-grade4', 'he', 'סוכות', 'כיתה ד׳ • שבת 16 באוקטובר 2027, ט״ו בתשרי תשפ״ח'),
  ('he-simchat-torah-grade4', 'he', 'שמחת תורה', 'כיתה ד׳ • שבת 23 באוקטובר 2027, כ״ב בתשרי תשפ״ח'),
  ('he-rabin-day-grade4', 'he', 'יום הזיכרון ליצחק רבין', 'כיתה ד׳ • יום חמישי 11 בנובמבר 2027, י״ב בחשוון תשפ״ח'),
  ('he-road-safety-grade4', 'he', 'שבוע הזהירות בדרכים', 'כיתה ד׳ • שבוע לאומי שנתי, בסתיו'),
  ('he-ben-gurion-day-grade4', 'he', 'יום בן־גוריון', 'כיתה ד׳ • יום ציון ממלכתי, ו׳ בכסלו');

-- A class starts with every unit of its grade on. Classes of this grade that exist today were
-- made before these units were, so they get them now; their teacher can switch them off.
insert into public.class_units (class_id, unit_id)
select c.id, u.id from public.classes c cross join (values
  ('he-hebrew-day-grade4'),
  ('he-space-week-grade4'),
  ('he-tu-bishvat-grade4'),
  ('he-family-day-grade4'),
  ('he-purim-grade4'),
  ('he-pesach-grade4'),
  ('he-holocaust-day-grade4'),
  ('he-memorial-day-grade4'),
  ('he-independence-day-grade4'),
  ('he-lag-baomer-grade4'),
  ('he-jerusalem-day-grade4'),
  ('he-shavuot-grade4'),
  ('he-rosh-hashana-grade4'),
  ('he-yom-kippur-grade4'),
  ('he-sukkot-grade4'),
  ('he-simchat-torah-grade4'),
  ('he-rabin-day-grade4'),
  ('he-road-safety-grade4'),
  ('he-ben-gurion-day-grade4')
) as u(id) where c.grade = 4
on conflict do nothing;

# RLS test checklist

The policies are the entire authorization model, so each line below must be proven with a real
session token before real student data is loaded. Turn each into an automated test (pgTAP or a
script using `supabase-js` with three signed-in clients) and keep it in this folder.

Set up: teacher T1 with class C1, teacher T2 with class C2, student S1 in C1, student S2 in C2,
parent P1 linked to S1.

## Must be allowed

- [ ] S1 inserts an attempt with `student_id = S1`.
- [ ] S1 reads their own attempts and profile, and class C1.
- [ ] T1 reads S1's profile and attempts, and lists C1's enrolments.
- [ ] T1 updates `unlock_all` on C1.
- [ ] P1 reads S1's profile, attempts and progress summaries.
- [ ] An anonymous-auth user calls `join_class` with C1's code and becomes a student in C1.

## Must be refused (zero rows or an error)

- [ ] S1 reads S2's attempts or profile.
- [ ] S1 inserts an attempt with `student_id = S2`.
- [ ] S1 updates or deletes any attempt, including their own.
- [ ] S1 updates `unlock_all` on C1, or changes their own `role`.
- [ ] S1 inserts into `enrolments` directly (must go through `join_class`).
- [ ] T1 reads S2's profile or attempts, or C2.
- [ ] T1 inserts an attempt for S1.
- [ ] T2 reads C1 by guessing its id.
- [ ] P1 reads S2's attempts.
- [ ] A teacher account calls `join_class` and becomes a student.
- [ ] A signed-out client reads any table.
- [ ] Any signed-in user inserts into `questions`, `question_translations` or `entitlements`.

## Open design question

`join_class` ties a student to one anonymous auth user, so the same child on a second device is
a new student. Decide before the first pilot: a per-student PIN, a teacher-issued personal code,
or letting the teacher merge duplicates.

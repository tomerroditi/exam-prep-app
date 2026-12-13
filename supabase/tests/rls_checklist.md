# Access-rule checklist

The policies are the entire authorization model. Every line below is proven by a check in
`rls.sql`; add the line and the check together when a policy changes.

Set up: admin ADM; teachers T1 (school A, class 4/1 with Dana and Noam), T2 (school B, class 4/1
with Omer), T3 (pending); anonymous sessions S1..S4; parent P1 linked to Dana.

## Must be allowed

- [x] A signed-out visitor lists schools and, for one school, the grade and number of its classes.
- [x] A teacher picks a school while pending; an admin approves them.
- [x] A teacher whose school is not listed requests it (name and city); asking again replaces the
      request, and choosing a listed school withdraws it. A rejected teacher who asks is pending again.
- [x] An admin reads every school request, adds the school (with a corrected name) or points the
      request at a listed school, or declines it; the teacher sees the outcome and stays pending.
- [x] An approved teacher creates a class in their own school and adds students; codes are generated.
- [x] The teacher renames and removes a student, sets `unlock_all`, and issues a new code.
- [x] A session with the right class and code becomes that student (case and spaces ignored).
- [x] The student reads their own row and class, and inserts and reads their own attempts.
- [x] A second device with the same code sees the same attempts.
- [x] The teacher reads their students' attempts.
- [x] The teacher switches a unit on for their own class and sets that unit's `unlock_all`.
- [x] The teacher switches sound off for their own class, and the student reads that setting.
- [x] The student reads the units of their own class.
- [x] The teacher switches a bonus game on for their own class, and the student reads the bonus
      games of their own class.
- [x] A linked parent reads the child's row and attempts.
- [x] An admin adds schools, sees every adult profile and class, approves, rejects, grants admin.
- [x] An admin lists every class with its student count, and the names of the students in a class.
- [x] An admin reads the audit log. Approvals, admin grants, new codes and added schools, classes
      and students are in it, with who did them; a change made by hand has no actor.

## Must be refused (zero rows or an error)

- [x] A signed-out visitor reads `classes`, `students` or `profiles`, or calls `claim_student`.
- [x] A pending or rejected teacher creates a class or reads classes, students or attempts.
- [x] A teacher sets their own `status`, `is_admin` or `role`, or calls the admin functions.
- [x] A teacher creates a class in another school, for another teacher, or one that already exists.
- [x] A teacher chooses a student's code, changes a class's grade, or adds a school.
- [x] A teacher reads, re-codes or removes another teacher's students, or inserts an attempt.
- [x] A teacher or parent account signs in as a student.
- [x] A session without a code reads students or classes, or inserts an attempt.
- [x] A wrong code, or a right code for a different class, signs nobody in.
- [x] After five wrong codes even the right one is refused for a while.
- [x] A student inserts an attempt for someone else, updates or deletes any attempt, renames
      themself, flips `unlock_all`, switches class sound, links a session directly, or reads profiles or the wrong-code log.
- [x] After a new code, devices on the old code see nothing and the old code fails.
- [x] An admin removes their own admin flag; an admin reads the `students` table, attempts or
      class units. The admin student list returns an id and a name, never a code.
- [x] A teacher, a student or a signed-out visitor calls `admin_list_classes` or
      `admin_list_class_students`.
- [x] A teacher switches the same unit on twice, switches on a unit that does not exist, sets
      `unlock_all` in the insert, or moves a class unit to another class.
- [x] A teacher reads, adds, changes or removes a class unit of another teacher's class.
- [x] A pending or rejected teacher, a session without a code, or a signed-out visitor reads class
      units. A student sees only their own class's units and cannot add, change or remove one.
- [x] A teacher switches the same bonus game on twice, uses a malformed game id, or changes a row.
- [x] A teacher reads, adds or removes a bonus game of another teacher's class. A pending or
      rejected teacher, an admin, a session without a code, or a signed-out visitor reads bonus
      games. A student sees only their own class's bonus games and cannot add or remove one.
- [x] A parent links themself to a child, creates a class or requests a school.
- [x] A school request for a listed school or with no name; an approved teacher with a school
      requesting one; a teacher writing or changing a request directly, reading another teacher's,
      or approving or declining one; an admin changing a request directly; approving one twice.
- [x] A parent, a student or a signed-out visitor requests a school or reads school requests.
- [x] Anyone signed in writes `units` or `entitlements`.
- [x] Any table in `public` has RLS off.
- [x] A teacher, a student or a signed-out visitor reads the audit log.
- [x] Anyone, the database owner included, writes to, changes or deletes from the audit log.
- [x] The audit log holds a child's name or a personal code.

## Not covered yet

- The class-wide limit (30 wrong codes in 15 minutes).
- `progress_summaries` (nothing writes it until the nightly job exists).

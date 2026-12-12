# Admins see which classes a teacher has and the students' names, and nothing else about children

The control panel lets an admin open a teacher, see their classes, and see the names of the
students in a class. Until now admins could read nothing about students. We loosened that on
purpose, and only this far: names and a count, read-only, through two `SECURITY DEFINER` functions
(`admin_list_classes`, `admin_list_class_students`) that return no personal code and no attempts.
The `students` policy itself is unchanged, so an admin still reads zero rows from the table.

## Considered options

- **Add `is_admin()` to the `students` select policy.** Rejected: it would expose the personal
  code, which is a credential that only the class's teacher and the printed slip may show.
- **Names and progress.** Rejected for now: an admin manages accounts and schools; a child's
  results are between the child, the teacher and the parent.

## Consequences

- The privacy policy says what admins can see; it changes in the same release as this decision.
- An admin action on a class or a student (delete, move to another teacher) needs its own
  decision. Nothing here grants a write.

# The catalogue of subjects and units lives in code; the database stores only which units a class has

A unit is code (activities, generators, verbatim teaching content), so the list of subjects and
their units is a registry in `src/units/registry.ts`, not database tables an admin edits. The
database keeps one `units` row per unit, because `attempts` point at it, and one `class_units` row
for each unit a teacher has switched on for a class. `class_units` also carries the unit's
unlock-all switch, which used to be class-wide.

## Considered options

- **`subjects` and `units` tables managed by admins.** Rejected for now: a unit cannot exist
  without code, so a row an admin adds would open nothing. Revisit when content moves into
  `questions` and `question_translations`.
- **Assignment per student.** Rejected for now: a teacher thinks in classes, and a per-student
  switch multiplies the work of setting a class up. `class_units` leaves room for a per-student
  override table later.

## Consequences

- Adding a unit is a code change plus a migration that inserts its `units` row.
- A new class starts with every registry unit of its grade switched on. The client inserts those
  rows right after the class, so a failure there leaves a class with no units, which the teacher
  fixes on the class's Units page.

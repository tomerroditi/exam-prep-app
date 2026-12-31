/** Words a teacher adds to a name to mark a student they made to try the site: "דנה בדיקה". */
const MARKS = ["בדיקה", "test"];

/** Whether a student is the teacher's own test student, going by a whole word in the name. */
export function isTestStudent(displayName: string): boolean {
  return displayName
    .toLowerCase()
    .split(/[\s()\-–,.]+/)
    .some((word) => MARKS.includes(word));
}

/** The order of a class list: test students first, so they never hide among the children, then by name. */
export function compareStudents(a: { displayName: string }, b: { displayName: string }): number {
  return Number(isTestStudent(b.displayName)) - Number(isTestStudent(a.displayName)) || a.displayName.localeCompare(b.displayName, "he");
}

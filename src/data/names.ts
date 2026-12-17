/**
 * A student's name as the teacher typed or pasted it, made clean: list numbering, bullets,
 * dots, stray numbers and spaces are cut from both ends (everything before the first letter and
 * after the last), and runs of spaces inside become one. Empty when there is no letter at all.
 */
export function cleanStudentName(raw: string): string {
  return raw
    .replace(/^[^\p{L}\p{M}]+/u, "")
    .replace(/[^\p{L}\p{M}]+$/u, "")
    .replace(/\s+/g, " ");
}

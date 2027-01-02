// The group task of floor 4: what the group wrote on the screen, and what it still needs. Pure.
import { wordCount } from "../kit/building/answerCheck";

export interface Station {
  place: string;
  sentence: string;
}
export interface GroupWork {
  groupName: string;
  /** One per role, in the order of the roles. */
  names: string[];
  stations: Station[];
  /** The group's own mark for each line of the rubric: 0, 1 or 2; null before it chose. */
  marks: (number | null)[];
}

export const MIN_STATIONS = 3;
export const MAX_STATIONS = 8;
const MIN_WORDS = 3;

export const emptyWork = (roles: number, rubric: number): GroupWork => ({
  groupName: "",
  names: Array.from({ length: roles }, () => ""),
  stations: Array.from({ length: MIN_STATIONS }, () => ({ place: "", sentence: "" })),
  marks: Array.from({ length: rubric }, () => null),
});

export type Missing = { what: "groupName" | "names" } | { what: "place" | "sentence" | "short"; station: number };

/** What is still missing, in the order of the page. Not every role needs a name: a group may be small. */
export function missingIn(work: GroupWork): Missing[] {
  return [
    ...(work.names.some((n) => n.trim()) ? [] : [{ what: "names" } as const]),
    ...(work.groupName.trim() ? [] : [{ what: "groupName" } as const]),
    ...work.stations.flatMap((s, i): Missing[] => [
      ...(s.place.trim() ? [] : [{ what: "place", station: i + 1 } as const]),
      ...(!s.sentence.trim() ? [{ what: "sentence", station: i + 1 } as const] : wordCount(s.sentence) < MIN_WORDS ? [{ what: "short", station: i + 1 } as const] : []),
    ]),
  ];
}

/** Whether leaving the page would lose something the group wrote. */
export const hasWriting = (work: GroupWork) => [work.groupName, ...work.names, ...work.stations.flatMap((s) => [s.place, s.sentence])].some((t) => t.trim() !== "");

/**
 * The sentence with an opener added, up to its first gap. An opener that ends in a prefix letter
 * ("התחלנו את המסע ב...") is left open for the next word; after a whole word comes a space.
 */
export function withStarter(sentence: string, starter: string): string {
  const opener = starter.split("...")[0].trim();
  const joined = [sentence.trim(), opener].filter(Boolean).join(" ");
  return /(^|\s)(כש|[בלשמהוכ])$/.test(opener) ? joined : `${joined} `;
}

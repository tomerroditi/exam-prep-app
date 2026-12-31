// The ready-made shortcuts of the units: what a teacher can open straight from the class's Units page.
import type { KitActivity } from "./kit/types";
import type { Shortcut } from "./types";

type Strings = (key: string, vars?: Record<string, unknown>) => string;

/** A practice unit: its games, then its tasks, each opened on the first level. */
export function playShortcuts(activities: Pick<KitActivity, "id" | "icon" | "game" | "lesson">[], c: Strings): Shortcut[] {
  const all = activities.map((a): Shortcut => ({
    group: a.game ? "games" : "tasks",
    icon: a.icon,
    label: c(`acts.${a.id}.n`),
    to: a.id === "learn" ? "/learn?level=0" : a.lesson ? `/learn?level=0&lesson=${a.id}` : `/play/${a.id}/0`,
  }));
  return [...all.filter((s) => s.group === "games"), ...all.filter((s) => s.group === "tasks")];
}

/** A building: its floors, from the first up. */
export const floorShortcuts = (count: number, c: Strings): Shortcut[] =>
  Array.from({ length: count }, (_, i) => ({ group: "floors", icon: String(i + 1), label: c(`floors.${i}.title`), to: `?level=${i}` }));

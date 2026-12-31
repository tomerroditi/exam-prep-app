import { describe, expect, it } from "vitest";
import { floorShortcuts, playShortcuts } from "./shortcuts";

const c = (key: string) => key;

describe("the shortcuts of a unit", () => {
  it("lists games before tasks and opens each where it is played", () => {
    const list = playShortcuts([{ id: "learn", icon: "📖" }, { id: "sort", icon: "🧺", game: true }, { id: "tips", icon: "💡", lesson: true }], c);
    expect(list.map((s) => [s.group, s.to])).toEqual([
      ["games", "/play/sort/0"],
      ["tasks", "/learn?level=0"],
      ["tasks", "/learn?level=0&lesson=tips"],
    ]);
  });
  it("opens floor 1 as the first level", () => {
    expect(floorShortcuts(4, c).map((s) => s.to)).toEqual(["?level=0", "?level=1", "?level=2", "?level=3"]);
  });
});

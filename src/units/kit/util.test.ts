import { describe, expect, it } from "vitest";
import { mixRound } from "./util";

const list = (...keys: string[]) => keys.map((key) => ({ key }));

describe("mixRound", () => {
  it("takes the same number from each list", () => {
    const round = mixRound([list("a1", "a2", "a3"), list("b1", "b2", "b3")], 4);
    expect(round).toHaveLength(4);
    expect(round.filter((q) => q.key.startsWith("a"))).toHaveLength(2);
  });

  it("never asks the same key twice", () => {
    const round = mixRound([list("x", "y"), list("x", "y", "z")], 3);
    expect(round.map((q) => q.key).sort()).toEqual(["x", "y", "z"]);
  });

  it("tops a short list up from what the other lists have left", () => {
    // The second list repeats the first, so it adds nothing; the first list's spare fills the round.
    const round = mixRound([list("a", "b", "c", "d"), list("a", "b")], 4);
    expect(round.map((q) => q.key).sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("returns what there is when the lists hold fewer questions than asked", () => {
    expect(mixRound([list("a"), list("a", "b")], 5)).toHaveLength(2);
  });
});

import { describe, expect, it } from "vitest";
import { WS_C, WS_C_PASSAGE } from "../../../content/building4";
import { REFERENT_REVEALS, REFERENT_TEXT } from "../../../content/building5";
import { ACTIVITIES as NOUNS } from "../../nouns/config";
import { ACTIVITIES as REFERENTS } from "../../referents/config";
import { REFERENTS_GAMES } from "../../building4/config";
import { NOUNS_GAMES } from "../../building5/config";
import { askedWords, markAsked } from "./askedWords";

const marked = (passage: string, qs: { q: string }[]) =>
  markAsked(passage, askedWords(qs.map((r) => r.q)))
    .filter((p) => p.asked)
    .map((p) => p.text);

describe("the words asked about in a passage", () => {
  it("are all marked, in the order of the text", () => {
    expect(marked(WS_C_PASSAGE, WS_C)).toEqual(["הוקמו", "תרומתו", "ונאבקו", "מפקדי", "ויחידותיו"]);
    expect(marked(REFERENT_TEXT, REFERENT_REVEALS)).toEqual(["הוא", "והם"]);
  });

  it("leaves the text itself as it was", () => {
    expect(markAsked(WS_C_PASSAGE, askedWords(WS_C.map((r) => r.q))).map((p) => p.text).join("")).toBe(WS_C_PASSAGE);
  });
});

describe("the games a building opens", () => {
  it("are games of the unit they open", () => {
    for (const g of REFERENTS_GAMES) expect(REFERENTS.find((a) => a.id === g.id)?.game).toBe(true);
    for (const g of NOUNS_GAMES) expect(NOUNS.find((a) => a.id === g.id)?.game).toBe(true);
  });
});

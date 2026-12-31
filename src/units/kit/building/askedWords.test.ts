import { describe, expect, it } from "vitest";
import { WS_C, WS_C_PASSAGE } from "../../../content/building4";
import { REFERENT_REVEALS, REFERENT_TEXT } from "../../../content/building5";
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

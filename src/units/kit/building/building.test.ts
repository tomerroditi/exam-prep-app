import { describe, expect, it } from "vitest";
import building4 from "../../../content/building4/strings.he.json";
import building5 from "../../../content/building5/strings.he.json";
import hanukkah from "../../../content/hanukkah/strings.he.json";
import holidays from "../../../content/holidays/strings.he.json";
import roshHashana from "../../../content/holidays/rosh-hashana/strings.he.json";

type Tree = { [k: string]: string | string[] | Tree };
const keys = (t: Tree, prefix = ""): string[] =>
  Object.entries(t).flatMap(([k, v]) => (typeof v === "object" && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

// The strings the shared building template reads: every building's strings must have them.
const TEMPLATE = ["unit", "floors", "steps", "check", "pass", "journal", "finish", "q", "slides", "lyrics", "report"];

describe("the building template's strings", () => {
  it("are in every building, with the same keys as building 5", () => {
    const pick = (t: Tree) => keys(Object.fromEntries(TEMPLATE.map((k) => [k, t[k]])) as Tree).filter((k) => !/^floors\.\d|^floors\.locked|^unit\.(extras|tag)|^finish\.unit|^steps\.(journal|group)$/.test(k));
    const reference = pick(building5 as unknown as Tree);
    for (const b of [building4, hanukkah]) expect(pick(b as unknown as Tree).sort()).toEqual(expect.arrayContaining(reference.sort()));
    // A holiday unit reads its own strings, then the shared holiday ones (lyrics are buildings 4 and 5 only).
    const holiday = { ...holidays, ...roshHashana, unit: { ...holidays.unit, ...roshHashana.unit }, floors: { ...holidays.floors, ...roshHashana.floors }, pass: { ...holidays.pass, ...roshHashana.pass }, report: { ...holidays.report, ...roshHashana.report } };
    expect(pick(holiday as unknown as Tree).sort()).toEqual(expect.arrayContaining(reference.filter((k) => !k.startsWith("lyrics.")).sort()));
  });
});

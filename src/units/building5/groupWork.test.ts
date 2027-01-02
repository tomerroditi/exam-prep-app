import { describe, expect, it } from "vitest";
import { emptyWork, hasWriting, missingIn, withStarter, type GroupWork } from "./groupWork";

const full: GroupWork = {
  groupName: "המטיילים",
  names: ["נועה", "", "", ""],
  stations: [
    { place: "החולה", sentence: "התחלנו את המסע בשמורת החולה" },
    { place: "הכרמל", sentence: "הגענו לכרמל וראינו מערה" },
    { place: "מצדה", sentence: "בסוף המסע עלינו למצדה" },
  ],
  marks: [null, null, null],
};

describe("the group task", () => {
  it("is complete with a group name, a member and a sentence for every station", () => {
    expect(missingIn(full)).toEqual([]);
  });

  it("says what is missing and at which station", () => {
    const stations = [full.stations[0], { place: "", sentence: "יפה" }, { place: "מצדה", sentence: " " }];
    expect(missingIn({ ...full, groupName: "", stations })).toEqual([{ what: "groupName" }, { what: "place", station: 2 }, { what: "short", station: 2 }, { what: "sentence", station: 3 }]);
  });

  it("leaves a prefix letter open for the next word", () => {
    expect(withStarter("", "התחלנו את המסע ב...")).toBe("התחלנו את המסע ב");
    expect(withStarter("", "הגענו ל... וראינו...")).toBe("הגענו ל");
    expect(withStarter("היה יפה.", "הרגע הכי מיוחד היה כש...")).toBe("היה יפה. הרגע הכי מיוחד היה כש");
    expect(withStarter("", "בסוף המסע...")).toBe("בסוף המסע ");
  });

  it("knows when leaving would lose writing", () => {
    expect(hasWriting(emptyWork(4, 3))).toBe(false);
    expect(hasWriting(full)).toBe(true);
  });
});

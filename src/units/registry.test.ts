import { afterEach, describe, expect, it, vi } from "vitest";

// The app's i18n reads the device's locale and sets the page's direction; a test has neither.
vi.mock("../i18n", async () => {
  const i18next = (await import("i18next")).default;
  const i18n = i18next.createInstance();
  await i18n.init({ lng: "he", resources: {}, initAsync: false });
  return { default: i18n };
});

// The registry reads the build mode when it loads, so each test loads it afresh.
async function registryIn(mode: string) {
  vi.resetModules();
  vi.stubEnv("MODE", mode);
  return import("./registry");
}

afterEach(() => vi.unstubAllEnvs());

describe("the catalogue each environment shows", () => {
  it("shows production only the released units: twelve Hebrew units, the Tnufa bank and buildings 4 and 5", async () => {
    const { SUBJECTS, UNITS, unitById } = await registryIn("production");
    expect(SUBJECTS.map((s) => s.id)).toEqual(["hebrew-language", "tnufa", "buildings"]);
    expect(UNITS).toHaveLength(15);
    expect(unitById("he-fact-opinion-grade4")).toBeDefined();
    expect(unitById("he-tnufa-grade4")).toBeDefined();
    expect(unitById("he-idioms-grade4")).toBeUndefined();
    expect(unitById("he-building4-grade4")).toBeDefined();
    expect(unitById("he-building5-grade4")).toBeDefined();
    expect(unitById("he-hanukkah-grade4")).toBeUndefined();
  });

  it("shows staging every unit", async () => {
    const { SUBJECTS, UNITS, unitById } = await registryIn("staging");
    expect(SUBJECTS.map((s) => s.id)).toEqual(["hebrew-language", "tnufa", "buildings", "holidays"]);
    expect(UNITS.length).toBeGreaterThan(12);
    expect(unitById("he-idioms-grade4")).toBeDefined();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { shareText, writingText } from "./shareText";

afterEach(() => vi.unstubAllGlobals());

describe("sending a child's writing", () => {
  it("puts every part under its name", () => {
    expect(writingText("יומן", [{ label: "מה עשינו?", text: " טיילנו " }])).toBe("יומן\n\n*מה עשינו?*\nטיילנו");
  });

  it("shares the text alone, never an address", async () => {
    const share = vi.fn(async () => {});
    vi.stubGlobal("navigator", { share });
    expect(await shareText("שלום")).toBe("shared");
    expect(share).toHaveBeenCalledWith({ text: "שלום" });
  });

  it("does not copy when the child closes the share sheet", async () => {
    const writeText = vi.fn();
    vi.stubGlobal("navigator", { share: () => Promise.reject(new DOMException("", "AbortError")), clipboard: { writeText } });
    expect(await shareText("שלום")).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies where there is no share sheet, and says so when it cannot", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: async () => {} } });
    expect(await shareText("שלום")).toBe("copied");
    vi.stubGlobal("navigator", {});
    expect(await shareText("שלום")).toBe("failed");
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A stand-in for the browser's WebAudio: it records what was started and lets a test choose
// whether the audio starts suspended, as it does on iPhones before the first tap.
class FakeContext {
  static instances: FakeContext[] = [];
  static startState: AudioContextState = "running";
  state: AudioContextState = FakeContext.startState;
  currentTime = 0;
  destination = {};
  started: string[] = [];
  resume = vi.fn(async () => {
    this.state = "running";
  });
  constructor() {
    FakeContext.instances.push(this);
  }
  createOscillator() {
    const osc = { type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (g: unknown) => g, start: () => this.started.push("note"), stop() {} };
    return osc;
  }
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (d: unknown) => d };
  }
  createBuffer() {
    return {};
  }
  createBufferSource() {
    return { buffer: null, connect: (d: unknown) => d, start: () => this.started.push("silence") };
  }
}

async function load() {
  vi.resetModules();
  return import("./sound");
}

beforeEach(() => {
  FakeContext.instances = [];
  FakeContext.startState = "running";
  vi.stubGlobal("AudioContext", FakeContext);
});
afterEach(() => vi.unstubAllGlobals());

describe("playSound", () => {
  it("plays the notes at once when the audio is running", async () => {
    const { playSound } = await load();
    playSound("right");
    expect(FakeContext.instances[0].started).toEqual(["note", "note"]);
  });

  it("has a sound of its own for a pair found in the memory game", async () => {
    const { playSound } = await load();
    playSound("pair");
    expect(FakeContext.instances[0].started).toHaveLength(4);
  });

  it("has a door for going into a floor: a handle, a creak and a thump", async () => {
    const { playSound } = await load();
    playSound("door");
    expect(FakeContext.instances[0].started.length).toBeGreaterThan(10);
  });

  it("waits for suspended audio to resume, then plays", async () => {
    FakeContext.startState = "suspended";
    const { playSound } = await load();
    playSound("right");
    const ctx = FakeContext.instances[0];
    expect(ctx.started).toEqual([]);
    await Promise.resolve();
    await Promise.resolve();
    expect(ctx.resume).toHaveBeenCalled();
    expect(ctx.started).toEqual(["note", "note"]);
  });
});

describe("unlockSound", () => {
  it("starts the audio from a tap with one silent sample, once", async () => {
    FakeContext.startState = "suspended";
    const { unlockSound } = await load();
    unlockSound();
    unlockSound();
    const ctx = FakeContext.instances[0];
    expect(ctx.resume).toHaveBeenCalled();
    expect(ctx.started).toEqual(["silence"]);
  });

  it("asks iPhones to play the sounds even when the phone is on silent", async () => {
    const audioSession = { type: "auto" };
    vi.stubGlobal("navigator", { audioSession });
    const { unlockSound } = await load();
    unlockSound();
    expect(audioSession.type).toBe("playback");
  });
});

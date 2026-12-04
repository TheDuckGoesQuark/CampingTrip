import { beforeEach, describe, expect, it, vi } from "vitest";

import { CUE_NAMES } from "./cues";

let sound: typeof import("./sound");
let store: typeof import("../../../store/sessionStore").useSessionStore;
let ctx: AudioContext;

const DAY = { birds: 1, crickets: 0, rain: 0, fire: 0 };
const fetched = () =>
  vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });

describe("the camp's sound", () => {
  beforeEach(async () => {
    vi.resetModules();
    ctx = new AudioContext();
    vi.doMock("../../../audio/audioContext", () => ({ getAudioContext: () => ctx }));
    vi.doMock("../../../audio/masterVolume", () => ({
      getMasterBus: () => ({ connect: vi.fn(), gain: { value: 1 } }),
    }));
    store = (await import("../../../store/sessionStore")).useSessionStore;
    store.setState({ soundEnabled: true });
    sound = await import("./sound");
    sound.resetSound();
  });

  it("makes no sound at all while the site is muted", () => {
    store.setState({ soundEnabled: false });
    sound.unlockSound();
    for (const name of CUE_NAMES) sound.play({ at: 0, name, ms: 3000 });
    sound.playEnding();
    sound.setAmbience(DAY);
    expect(ctx.createGain).not.toHaveBeenCalled();
    expect(ctx.createOscillator).not.toHaveBeenCalled();
    expect(ctx.createBufferSource).not.toHaveBeenCalled();
  });

  it("makes no sound before the first press", () => {
    sound.play({ at: 0, name: "chop", ms: 0 });
    sound.setAmbience(DAY);
    expect(ctx.createGain).not.toHaveBeenCalled();
  });

  it("sounds every cue once a press has unlocked it", () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    sound.unlockSound();
    for (const name of CUE_NAMES) {
      vi.mocked(ctx.createGain).mockClear();
      sound.play({ at: 0, name, ms: 3000 });
      expect(ctx.createGain, name).toHaveBeenCalled();
    }
  });

  it("strums the song while there is no recording", async () => {
    vi.mocked(ctx.decodeAudioData).mockRejectedValue(new Error("not audio"));
    await sound.loadGuitar(fetched());
    sound.unlockSound();
    sound.play({ at: 0, name: "song", ms: 3000 });
    const buffers = vi.mocked(ctx.createBufferSource).mock.results.map((r) => r.value.buffer);
    expect(buffers.length).toBeGreaterThan(6);
  });

  it("plays the recording for the song once it has loaded", async () => {
    const buffer = { duration: 30 } as AudioBuffer;
    vi.mocked(ctx.decodeAudioData).mockResolvedValue(buffer);
    const fetchClip = fetched();
    await sound.loadGuitar(fetchClip);
    expect(fetchClip).toHaveBeenCalledWith(sound.GUITAR_CLIP);

    sound.unlockSound();
    sound.play({ at: 0, name: "song", ms: 12_000 });
    const [source] = vi.mocked(ctx.createBufferSource).mock.results.map((r) => r.value);
    expect(source.buffer).toBe(buffer);
    expect(source.start).toHaveBeenCalledWith(ctx.currentTime, 0, 12);
  });

  it("starts the bed of sound once and lets it fall silent when muted", () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    sound.unlockSound();
    sound.setAmbience(DAY);
    const loops = vi.mocked(ctx.createBufferSource).mock.calls.length;
    sound.setAmbience(DAY);
    expect(ctx.createBufferSource).toHaveBeenCalledTimes(loops);

    store.setState({ soundEnabled: false });
    sound.setAmbience(DAY);
    const [rain] = vi.mocked(ctx.createBufferSource).mock.results.map((r) => r.value);
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    expect(rain.stop).toHaveBeenCalled();
  });
});

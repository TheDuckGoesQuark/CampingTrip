import { beforeEach, describe, expect, it, vi } from "vitest";

import { fromDecibels } from "../../../audio/clips";
import { CUE_NAMES } from "./cues";
import { gainOf, SAMPLES } from "./samples";

let sound: typeof import("./sound");
let store: typeof import("../../../store/sessionStore").useSessionStore;
let ctx: AudioContext;

const DAY = { birds: 1, crickets: 0, rain: 0, fire: 0 };
const fetched = () =>
  vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
const sources = () => vi.mocked(ctx.createBufferSource).mock.results.map((r) => r.value);
async function settled() {
  for (let tick = 0; tick < 10; tick++) await Promise.resolve();
}

describe("the camp's sound", () => {
  beforeEach(async () => {
    vi.resetModules();
    ctx = new AudioContext();
    vi.doMock("../../../audio/audioContext", () => ({ getAudioContext: () => ctx }));
    vi.doMock("../../../audio/masterVolume", () => ({
      getMasterBus: () => ({ connect: vi.fn(), gain: { value: 1 } }),
    }));
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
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

  it("synthesises every cue while its recording has not loaded", () => {
    sound.unlockSound();
    for (const name of CUE_NAMES) {
      vi.mocked(ctx.createGain).mockClear();
      sound.play({ at: 0, name, ms: 3000 });
      expect(ctx.createGain, name).toHaveBeenCalled();
    }
  });

  it("plays a cue's recording at its level in the mix once it has loaded", async () => {
    const recording = { duration: 0.5 } as AudioBuffer;
    vi.mocked(ctx.decodeAudioData).mockResolvedValue(recording);
    await sound.loadSamples(fetched());
    sound.unlockSound();
    sound.play({ at: 0, name: "chop", ms: 0 });

    const [source] = sources();
    expect(source.buffer).toBe(recording);
    const levels = vi.mocked(ctx.createGain).mock.results.map((r) => r.value.gain.value);
    expect(levels).toContain(fromDecibels(gainOf(SAMPLES.chop!)));
  });

  it("lets the one sad note fall a step each time it is played", async () => {
    await sound.loadSamples(fetched());
    sound.unlockSound();
    for (let note = 0; note < 3; note++) sound.play({ at: 0, name: "sadNote", ms: 0 });
    expect(sources().map((source) => source.playbackRate.value)).toEqual(SAMPLES.sadNote!.rates);
  });

  it("strums the song while there is no recording", async () => {
    vi.mocked(ctx.decodeAudioData).mockRejectedValue(new Error("not audio"));
    await sound.loadSamples(fetched());
    sound.unlockSound();
    sound.play({ at: 0, name: "song", ms: 3000 });
    expect(sources().length).toBeGreaterThan(6);
  });

  it("plays the recording for the song once it has loaded", async () => {
    const buffer = { duration: 30 } as AudioBuffer;
    vi.mocked(ctx.decodeAudioData).mockResolvedValue(buffer);
    const fetchClip = fetched();
    await sound.loadSamples(fetchClip);
    expect(fetchClip).toHaveBeenCalledWith(sound.GUITAR_CLIP);

    sound.unlockSound();
    sound.play({ at: 0, name: "song", ms: 12_000 });
    const [source] = sources();
    expect(source.buffer).toBe(buffer);
    expect(source.start).toHaveBeenCalledWith(ctx.currentTime, 0, 12);
  });

  it("loops the bed's recordings once, and stops them when muted", async () => {
    vi.useFakeTimers();
    vi.mocked(globalThis.fetch).mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    } as Response);
    sound.unlockSound();
    sound.setAmbience(DAY);
    await settled();
    const loops = sources().filter((source) => source.loop);
    expect(loops).toHaveLength(4);

    sound.setAmbience(DAY);
    await settled();
    expect(sources().filter((source) => source.loop)).toHaveLength(4);

    store.setState({ soundEnabled: false });
    sound.setAmbience(DAY);
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
    for (const loop of loops) expect(loop.stop).toHaveBeenCalled();
  });
});

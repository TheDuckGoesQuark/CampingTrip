import { getAudioContext } from "../../../audio/audioContext";
import { fromDecibels, loadClip } from "../../../audio/clips";
import { getMasterBus } from "../../../audio/masterVolume";
import { useSessionStore } from "../../../store/sessionStore";
import { asset } from "../../../utils/assetPath";
import { type Bed, startBed } from "./ambience";
import type { Ambience, Cue, CueName } from "./cues";
import { gainOf, type Sample, SAMPLES } from "./samples";
import { synthEnding, synthSong, VOICES } from "./synth";

/** Jordan's recording of the song at the gathering. Until it exists, `synthSong` strums one. */
export const GUITAR_CLIP = asset("audio/camp/guitar.mp3");

const GAME_LEVEL = 0.5;
const SONG_FADE_SECONDS = 1.2;

function isMuted(): boolean {
  return !useSessionStore.getState().soundEnabled;
}

let bus: GainNode | null = null;
let unlocked = false;
let bed: Bed | null = null;
let guitar: AudioBuffer | null = null;
const recorded = new Map<CueName, readonly AudioBuffer[]>();
const turns = new Map<CueName, number>();

function gameBus(ac: AudioContext): GainNode {
  if (bus) return bus;
  bus = ac.createGain();
  bus.gain.value = GAME_LEVEL;
  bus.connect(getMasterBus());
  return bus;
}

/** Each cue's recordings, kept only when every file of it decodes, and the guitar if it exists. */
export async function loadSamples(fetchClip: typeof fetch = fetch): Promise<void> {
  const entries = Object.entries(SAMPLES) as [CueName, Sample][];
  await Promise.all([
    loadClip(GUITAR_CLIP, fetchClip).then((buffer) => {
      guitar = buffer;
    }),
    ...entries.map(async ([name, sample]) => {
      const buffers = await Promise.all(sample.files.map((file) => loadClip(file, fetchClip)));
      if (buffers.every((buffer) => buffer !== null)) recorded.set(name, buffers);
    }),
  ]);
}

/**
 * The browser keeps audio suspended until a press, so an item button calls this first. Until it
 * has, the camp makes no sound, the ambience included.
 */
export function unlockSound(): void {
  if (isMuted()) return;
  getAudioContext();
  unlocked = true;
  void loadSamples();
}

function playSong(ac: AudioContext, out: AudioNode, buffer: AudioBuffer, ms: number) {
  const t = ac.currentTime;
  const seconds = Math.min(buffer.duration, ms / 1000);
  const fade = ac.createGain();
  fade.gain.setValueAtTime(1, t);
  fade.gain.setValueAtTime(1, t + Math.max(0, seconds - SONG_FADE_SECONDS));
  fade.gain.linearRampToValueAtTime(0, t + seconds);
  fade.connect(out);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.connect(fade);
  source.start(t, 0, seconds);
}

/** Takes the cue's recordings, and its rates, in turn, so a run of steps is never one step. */
function playRecorded(
  ac: AudioContext,
  out: AudioNode,
  name: CueName,
  buffers: readonly AudioBuffer[],
) {
  const sample = SAMPLES[name]!;
  const turn = turns.get(name) ?? 0;
  turns.set(name, turn + 1);
  const level = ac.createGain();
  level.gain.value = fromDecibels(gainOf(sample));
  level.connect(out);
  const source = ac.createBufferSource();
  source.buffer = buffers[turn % buffers.length];
  if (sample.rates) source.playbackRate.value = sample.rates[turn % sample.rates.length];
  source.connect(level);
  source.start(ac.currentTime);
}

export function play(cue: Cue): void {
  if (!unlocked || isMuted()) return;
  const ac = getAudioContext();
  const out = gameBus(ac);
  const buffers = recorded.get(cue.name);
  if (cue.name === "song" && guitar) playSong(ac, out, guitar, cue.ms);
  else if (cue.name === "song") synthSong(ac, out, ac.currentTime, cue.ms);
  else if (buffers) playRecorded(ac, out, cue.name, buffers);
  else VOICES[cue.name](ac, out, ac.currentTime, cue.ms);
}

export function playEnding(): void {
  if (!unlocked || isMuted()) return;
  const ac = getAudioContext();
  synthEnding(ac, gameBus(ac), ac.currentTime, 0);
}

export function setAmbience(ambience: Ambience | null): void {
  if (ambience === null || !unlocked || isMuted()) {
    bed?.stop();
    bed = null;
    return;
  }
  if (!bed) {
    const ac = getAudioContext();
    bed = startBed(ac, gameBus(ac));
  }
  bed.set(ambience);
}

export function resetSound(): void {
  bed?.stop();
  bus = null;
  bed = null;
  unlocked = false;
  guitar = null;
  recorded.clear();
  turns.clear();
}

import { getAudioContext } from "../../../audio/audioContext";
import { getMasterBus } from "../../../audio/masterVolume";
import { useSessionStore } from "../../../store/sessionStore";
import { asset } from "../../../utils/assetPath";
import { type Bed, startBed } from "./ambience";
import type { Ambience, Cue } from "./cues";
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
let clip: AudioBuffer | null = null;
let clipRequested = false;

function gameBus(ac: AudioContext): GainNode {
  if (bus) return bus;
  bus = ac.createGain();
  bus.gain.value = GAME_LEVEL;
  bus.connect(getMasterBus());
  return bus;
}

/**
 * Fetches the recording once. A missing file, which the dev server and the live site both answer
 * with the app's HTML, fails to decode and leaves the strummed song in place.
 */
export async function loadGuitar(fetchClip: typeof fetch = fetch): Promise<void> {
  if (clipRequested) return;
  clipRequested = true;
  try {
    const response = await fetchClip(GUITAR_CLIP);
    if (!response.ok) return;
    clip = await getAudioContext().decodeAudioData(await response.arrayBuffer());
  } catch {
    clip = null;
  }
}

/**
 * The browser keeps audio suspended until a press, so an item button calls this first. Until it
 * has, the camp makes no sound, the ambience included.
 */
export function unlockSound(): void {
  if (isMuted()) return;
  getAudioContext();
  unlocked = true;
  void loadGuitar();
}

function playClip(ac: AudioContext, out: AudioNode, buffer: AudioBuffer, ms: number) {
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

export function play(cue: Cue): void {
  if (!unlocked || isMuted()) return;
  const ac = getAudioContext();
  const out = gameBus(ac);
  if (cue.name === "song" && clip) playClip(ac, out, clip, cue.ms);
  else if (cue.name === "song") synthSong(ac, out, ac.currentTime, cue.ms);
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
  clip = null;
  clipRequested = false;
}

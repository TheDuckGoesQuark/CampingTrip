/**
 * The campfire: a looped CC0 recording, the same one the camp game's fire plays. Should it fail
 * to load, a synthesised fire burns instead, low-passed noise for its body and random short
 * bursts for its crackles.
 *
 * Web Audio stays mute until the page has seen a user gesture, so `startCampfire`
 * declines to build a graph that would play to nobody and reports the failure
 * through `isCampfirePlaying`, leaving the caller to retry on one.
 */

import { asset } from "../utils/assetPath";
import { getAudioContext } from "./audioContext";
import { fromDecibels, loadClip, startLoop } from "./clips";
import { getMasterBus } from "./masterVolume";

export const CAMPFIRE_CLIP = asset("audio/ambience/campfire.mp3");

/** How far the recording sits over the caller's volume, the file being mastered at -40 dBFS. */
const RECORDING_DB = 8;

let masterGain: GainNode | null = null;
let baseSource: AudioBufferSourceNode | null = null;
let playing = false;
let crackleTimeout: ReturnType<typeof setTimeout> | null = null;

function createNoiseBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const sr = context.sampleRate;
  const length = sr * seconds;
  const buffer = context.createBuffer(1, length, sr);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5 * 0.5 + white * 0.5;
  }
  return buffer;
}

/** Random short bursts, each reading as one crackle. Reschedules itself. */
function scheduleCrackle(context: AudioContext, into: GainNode) {
  const t = context.currentTime;

  const burstLen = 0.01 + Math.random() * 0.03;
  const samples = Math.round(context.sampleRate * burstLen);
  const buf = context.createBuffer(1, samples, context.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < samples; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const src = context.createBufferSource();
  src.buffer = buf;

  const bp = context.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 800 + Math.random() * 2500;
  bp.Q.value = 1 + Math.random() * 3;

  const env = context.createGain();
  const vol = 0.08 + Math.random() * 0.2;
  env.gain.setValueAtTime(vol, t);
  env.gain.exponentialRampToValueAtTime(0.001, t + burstLen + 0.04);

  const pan = context.createStereoPanner();
  pan.pan.value = (Math.random() - 0.5) * 0.8;

  src.connect(bp).connect(env).connect(pan).connect(into);
  src.start(t);
  src.stop(t + burstLen + 0.06);

  crackleTimeout = setTimeout(() => scheduleCrackle(context, into), 40 + Math.random() * 180);
}

function burnSynthesised(context: AudioContext, into: GainNode): AudioBufferSourceNode {
  const base = context.createBufferSource();
  base.buffer = createNoiseBuffer(context, 6);
  base.loop = true;

  const baseLp = context.createBiquadFilter();
  baseLp.type = "lowpass";
  baseLp.frequency.value = 400;
  baseLp.Q.value = 0.5;

  const baseGain = context.createGain();
  baseGain.gain.value = 0.35;

  base.connect(baseLp).connect(baseGain).connect(into);
  base.start();

  scheduleCrackle(context, into);
  return base;
}

export function startCampfire(volume = 0.18) {
  if (playing) return;
  const context = getAudioContext();
  if (context.state !== "running") return;

  const graph = context.createGain();
  graph.gain.value = 0;
  graph.connect(getMasterBus());
  graph.gain.linearRampToValueAtTime(volume, context.currentTime + 1);
  masterGain = graph;
  playing = true;

  void loadClip(CAMPFIRE_CLIP).then((buffer) => {
    if (masterGain !== graph) return;
    if (!buffer) {
      baseSource = burnSynthesised(context, graph);
      return;
    }
    const recording = context.createGain();
    recording.gain.value = fromDecibels(RECORDING_DB);
    recording.connect(graph);
    baseSource = startLoop(context, buffer, recording);
  });
}

export function stopCampfire(fadeTime = 1.0) {
  if (!playing || !masterGain) return;
  const context = getAudioContext();

  // Detached before the fade so a relight during it builds a fresh graph
  // rather than racing the teardown timer for this one.
  const stopping = { gain: masterGain, base: baseSource };
  masterGain = null;
  baseSource = null;
  playing = false;

  if (crackleTimeout) {
    clearTimeout(crackleTimeout);
    crackleTimeout = null;
  }

  stopping.gain.gain.cancelScheduledValues(context.currentTime);
  stopping.gain.gain.setValueAtTime(stopping.gain.gain.value, context.currentTime);
  stopping.gain.gain.linearRampToValueAtTime(0, context.currentTime + fadeTime);

  setTimeout(
    () => {
      try {
        stopping.base?.stop();
      } catch {
        /* already stopped */
      }
      stopping.gain.disconnect();
    },
    fadeTime * 1000 + 200,
  );
}

export function isCampfirePlaying() {
  return playing;
}

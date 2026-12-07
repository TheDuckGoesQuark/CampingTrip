import { fromDecibels, loadClip, startLoop } from "../../../audio/clips";
import type { Ambience } from "./cues";
import { BEDS, gainOf } from "./samples";

const GLIDE_SECONDS = 0.4;
const LAYERS = Object.keys(BEDS) as (keyof Ambience)[];

export interface Bed {
  set(ambience: Ambience): void;
  stop(): void;
}

function glide(ac: AudioContext, gain: GainNode, to: number) {
  const t = ac.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(to, t + GLIDE_SECONDS);
}

/** The camp's bed of sound: a recording looped for each layer, each with its own gain. */
export function startBed(ac: AudioContext, out: AudioNode): Bed {
  const gains = Object.fromEntries(
    LAYERS.map((layer) => {
      const gain = ac.createGain();
      gain.gain.value = 0;
      gain.connect(out);
      return [layer, gain];
    }),
  ) as Record<keyof Ambience, GainNode>;
  const loops: AudioBufferSourceNode[] = [];
  let stopped = false;

  for (const layer of LAYERS) {
    void loadClip(BEDS[layer].files[0]).then((buffer) => {
      if (buffer && !stopped) loops.push(startLoop(ac, buffer, gains[layer]));
    });
  }

  return {
    set(next) {
      for (const layer of LAYERS) {
        glide(ac, gains[layer], next[layer] * fromDecibels(gainOf(BEDS[layer])));
      }
    },
    stop() {
      stopped = true;
      for (const layer of LAYERS) glide(ac, gains[layer], 0);
      setTimeout(
        () => {
          for (const loop of loops) loop.stop();
          for (const layer of LAYERS) gains[layer].disconnect();
        },
        GLIDE_SECONDS * 1000 + 100,
      );
    },
  };
}

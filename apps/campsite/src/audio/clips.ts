import { getAudioContext } from "./audioContext";

const loaded = new Map<string, Promise<AudioBuffer | null>>();

/**
 * Fetches and decodes a recording once, however many callers ask. A missing file, which the dev
 * server and the live site both answer with the app's HTML, fails to decode and resolves null.
 */
export function loadClip(
  url: string,
  fetchClip: typeof fetch = fetch,
): Promise<AudioBuffer | null> {
  let clip = loaded.get(url);
  if (!clip) {
    clip = fetchClip(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((bytes) => getAudioContext().decodeAudioData(bytes))
      .catch(() => null);
    loaded.set(url, clip);
  }
  return clip;
}

/** An mp3 decodes with a sliver of encoder padding at each end, which a loop would gap over. */
const PADDING_SECONDS = 0.06;

export function startLoop(
  ac: AudioContext,
  buffer: AudioBuffer,
  out: AudioNode,
): AudioBufferSourceNode {
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = PADDING_SECONDS;
  source.loopEnd = buffer.duration - PADDING_SECONDS;
  source.connect(out);
  source.start(ac.currentTime, PADDING_SECONDS);
  return source;
}

export const fromDecibels = (db: number): number => 10 ** (db / 20);

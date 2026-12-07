import { describe, expect, it } from "vitest";

import { readFound, writeFound } from "./found";

function memory(initial: Record<string, string> = {}): () => Storage {
  const held = new Map(Object.entries(initial));
  const storage = {
    getItem: (key: string) => held.get(key) ?? null,
    setItem: (key: string, value: string) => void held.set(key, value),
  };
  return () => storage as Storage;
}

const refusing = (): Storage => {
  throw new Error("storage is blocked");
};

describe("found endings", () => {
  it("reads back what it wrote", () => {
    const storage = memory();
    writeFound(["quiet", "goose"], storage);
    expect(readFound(storage)).toEqual(["goose", "quiet"]);
  });

  it("starts empty", () => {
    expect(readFound(memory())).toEqual([]);
  });

  it("ignores anything stored that is not an ending", () => {
    expect(readFound(memory({ "camp-endings": '["quiet","nonsense",3]' }))).toEqual(["quiet"]);
    expect(readFound(memory({ "camp-endings": '{"quiet":true}' }))).toEqual([]);
    expect(readFound(memory({ "camp-endings": "not json" }))).toEqual([]);
  });

  it("reads nothing and writes nothing when storage refuses", () => {
    expect(readFound(refusing)).toEqual([]);
    expect(() => writeFound(["quiet"], refusing)).not.toThrow();
  });
});

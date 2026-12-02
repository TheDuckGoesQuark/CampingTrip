import { MACHINES, type Guard, type Item } from "./rules";

interface Arrow {
  from: string;
  to: string;
  when?: readonly Guard[];
}

const START = "[*]";

/** One item's machine as Mermaid `stateDiagram-v2` text, read straight from the rules table. */
export function diagramOf(item: Item): string {
  const machine: { start: readonly Omit<Arrow, "from">[]; grow: readonly Arrow[] } = MACHINES[item];
  const arrows: Arrow[] = [
    ...machine.start.map((edge) => ({ ...edge, from: START })),
    ...machine.grow,
  ];

  const lines = arrows.map((arrow, index) => {
    const label = labelOf(arrow, arrows.slice(0, index));
    return `  ${arrow.from} --> ${arrow.to}${label ? `: ${label}` : ""}`;
  });
  if (arrows.some((arrow) => arrow.to === "waiting")) {
    lines.push("  note right of waiting: starts the turn after the tent goes up");
  }
  return ["stateDiagram-v2", ...lines].join("\n");
}

// The first passing edge wins, which a diagram cannot show, so a fallback says so.
function labelOf(arrow: Arrow, earlier: readonly Arrow[]): string {
  if (arrow.when?.length) return arrow.when.map((guard) => guard.label).join(" and ");
  return earlier.some((other) => other.from === arrow.from) ? "otherwise" : "";
}

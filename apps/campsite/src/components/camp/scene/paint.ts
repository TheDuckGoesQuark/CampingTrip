import { PALETTE, type PaletteKey, TRANSPARENT } from "../art/palette";
import { ACTION_CELL, FACE_CELL, PERSON_CELL } from "../art/people";
import type { PixelGrid } from "../art/types";
import { type GridName, gridOf, sizeOf } from "./grids";
import { type Point, SCENE } from "./layout";
import type { DrawOp, Scene } from "./scene";

/** The people's sheets, each null until it has loaded. */
export interface Art {
  people: CanvasImageSource | null;
  actions: CanvasImageSource | null;
  faces: CanvasImageSource | null;
}

const NIGHT = "14, 18, 52";
const FIRELIGHT = "248, 150, 60";
const DARKEST = 0.62;
/** The dark lifts in rings towards the fire: the share of the glow's radius, and how much it lifts. */
const RINGS = [
  [1, 0.2],
  [0.82, 0.24],
  [0.64, 0.28],
  [0.46, 0.32],
] as const;

export function drawGrid(ctx: CanvasRenderingContext2D, grid: PixelGrid): void {
  grid.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (key === TRANSPARENT) return;
      ctx.fillStyle = PALETTE[key as PaletteKey];
      ctx.fillRect(x, y, 1, 1);
    });
  });
}

const images = new Map<GridName, HTMLCanvasElement | null>();

function imageOf(name: GridName): HTMLCanvasElement | null {
  const cached = images.get(name);
  if (cached !== undefined) return cached;
  const image = document.createElement("canvas");
  Object.assign(image, sizeOf(name));
  const ctx = image.getContext("2d");
  if (ctx) drawGrid(ctx, gridOf(name));
  const drawn = ctx ? image : null;
  images.set(name, drawn);
  return drawn;
}

/** An ellipse as one-pixel rows, so its edge is made of whole art pixels. */
function ellipse(ctx: CanvasRenderingContext2D, centre: Point, radiusX: number, radiusY: number) {
  ctx.beginPath();
  for (let dy = -radiusY; dy < radiusY; dy++) {
    const half = Math.round(radiusX * Math.sqrt(1 - ((dy + 0.5) / radiusY) ** 2));
    ctx.rect(centre.x - half, centre.y + dy, half * 2, 1);
  }
}

function tile(
  ctx: CanvasRenderingContext2D,
  name: GridName,
  left: number,
  top: number,
  columns: number,
  rows: number,
) {
  const image = imageOf(name);
  if (!image) return;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      ctx.drawImage(image, left + column * image.width, top + row * image.height);
    }
  }
}

function drawOp(ctx: CanvasRenderingContext2D, op: DrawOp, art: Art) {
  if (op.kind === "tiles") return tile(ctx, op.grid, op.x, op.y, op.columns, op.rows);

  if (op.kind === "patch") {
    const { width, height } = sizeOf(op.grid);
    const left = Math.floor((op.x - op.radiusX) / width);
    const top = Math.floor((op.y - op.radiusY) / height);
    ctx.save();
    ellipse(ctx, op, op.radiusX, op.radiusY);
    ctx.clip();
    const columns = Math.ceil((op.radiusX * 2) / width) + 1;
    const rows = Math.ceil((op.radiusY * 2) / height) + 1;
    tile(ctx, op.grid, left * width, top * height, columns, rows);
    ctx.restore();
    return;
  }

  if (op.kind === "person") return drawPerson(ctx, op, art);

  const image = imageOf(op.grid);
  if (!image) return;
  const { width, height } = sizeOf(op.grid);
  const shownRows = Math.ceil(height * (op.reveal ?? 1));
  const skipped = height - shownRows;
  mirrored(ctx, op.x, op.y, width, op.flipped, () =>
    ctx.drawImage(image, 0, skipped, width, shownRows, 0, skipped, width, shownRows),
  );
}

function mirrored(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  flipped: boolean | undefined,
  draw: () => void,
) {
  ctx.save();
  ctx.translate(x + (flipped ? width : 0), y);
  if (flipped) ctx.scale(-1, 1);
  draw();
  ctx.restore();
}

function drawPerson(ctx: CanvasRenderingContext2D, op: DrawOp & { kind: "person" }, art: Art) {
  const sheet = art[op.sheet];
  if (!sheet) return;
  const { width, height } = op.sheet === "actions" ? ACTION_CELL : PERSON_CELL;
  mirrored(ctx, op.x, op.y, width, op.flipped, () =>
    ctx.drawImage(sheet, op.frame * width, op.row * height, width, height, 0, 0, width, height),
  );
  const { face } = op;
  const { faces } = art;
  if (!face || !faces) return;
  const { width: w, height: h } = FACE_CELL;
  mirrored(ctx, face.x, face.y, w, op.flipped, () =>
    ctx.drawImage(faces, face.column * w, face.row * h, w, h, 0, 0, w, h),
  );
}

let shade: HTMLCanvasElement | null = null;

function darkness(night: number, glow: Scene["glow"]): HTMLCanvasElement | null {
  shade ??= Object.assign(document.createElement("canvas"), SCENE);
  const ctx = shade.getContext("2d");
  if (!ctx) return null;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, SCENE.width, SCENE.height);
  ctx.fillStyle = `rgba(${NIGHT}, ${DARKEST * night})`;
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);
  if (!glow) return shade;

  ctx.globalCompositeOperation = "destination-out";
  for (const [share, lift] of RINGS) {
    ctx.fillStyle = `rgba(0, 0, 0, ${lift})`;
    ellipse(ctx, glow, Math.round(glow.radius * share), Math.round(glow.radius * share * 0.8));
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgba(${FIRELIGHT}, ${0.08 * night})`;
  ellipse(ctx, glow, Math.round(glow.radius * 0.72), Math.round(glow.radius * 0.58));
  ctx.fill();
  return shade;
}

let shining: HTMLCanvasElement | null = null;

/**
 * Whatever is lit, to be drawn again over the dark, with each person cut out of the lit things
 * they stand in front of: a string of lights shines past a head and not across it.
 */
function lights(scene: Scene, art: Art): HTMLCanvasElement | null {
  shining ??= Object.assign(document.createElement("canvas"), SCENE);
  const ctx = shining.getContext("2d");
  if (!ctx) return null;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, SCENE.width, SCENE.height);
  for (const op of scene.ops) {
    const lit = op.kind === "grid" && op.lit;
    if (!lit && op.kind !== "person") continue;
    ctx.globalCompositeOperation = lit ? "source-over" : "destination-out";
    drawOp(ctx, op, art);
  }
  return shining;
}

/** Draws a scene. `scale` is device pixels per art pixel, a whole number. */
export function paint(ctx: CanvasRenderingContext2D, scene: Scene, art: Art, scale: number) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SCENE.width, SCENE.height);
  for (const op of scene.ops) drawOp(ctx, op, art);
  if (scene.night <= 0) return;

  const dark = darkness(scene.night, scene.glow);
  if (dark) ctx.drawImage(dark, 0, 0);
  const lit = lights(scene, art);
  if (lit) ctx.drawImage(lit, 0, 0);
}

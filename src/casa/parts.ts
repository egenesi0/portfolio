// Building parts, drawn in elevation and given real depth. Boxes are {x, y, w, h} with y at the bottom.
import { Vector2 } from 'three';
import { Ink, type P3 } from './ink';
import type { Paint } from './paints';

export type Rect = { x: number; y: number; w: number; h: number };

/** A small random number that is always the same for the same seed. */
export const chance = (seed: number) => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The plain wall, with holes for the windows. */
export function wall(ink: Ink, x0: number, y0: number, x1: number, y1: number, holes: Rect[], paint: Paint = 'wall') {
  const cut = (a: number, b: number, list: number[]) =>
    [...new Set([a, b, ...list.filter((v) => v > a && v < b)])].sort((p, q) => p - q);
  const xs = cut(x0, x1, holes.flatMap((h) => [h.x, h.x + h.w]));
  const ys = cut(y0, y1, holes.flatMap((h) => [h.y, h.y + h.h]));
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      const cy = (ys[j] + ys[j + 1]) / 2;
      if (holes.some((h) => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h)) continue;
      ink.poly([[xs[i], ys[j], 0], [xs[i + 1], ys[j], 0], [xs[i + 1], ys[j + 1], 0], [xs[i], ys[j + 1], 0]], paint);
    }
}

/** The thickness of the wall around a hole, and the room behind it. */
export function room(ink: Ink, r: Rect, o: { lamp?: number; deep?: number; thick?: number; back?: Paint; side?: Paint; floor?: Paint; splay?: number } = {}) {
  const { lamp = 0, deep = 190, thick = 34, back = 'roomBack', side = 'room', floor = 'roomFloor', splay = 40 } = o;
  const { x, y } = r;
  const X = x + r.w;
  const Y = y + r.h;
  const t = -thick;
  const d = -deep;
  // reveal
  ink.poly([[x, y, 0], [x, y, t], [x, Y, t], [x, Y, 0]], 'wallTrim', { lamp });
  ink.poly([[X, y, t], [X, y, 0], [X, Y, 0], [X, Y, t]], 'wallTrim', { lamp });
  ink.poly([[x, Y, t], [X, Y, t], [X, Y, 0], [x, Y, 0]], 'wallTrim', { lamp });
  ink.poly([[x, y, 0], [X, y, 0], [X, y, t], [x, y, t]], 'stone', { lamp });
  ink.path([[x, y, t], [x, Y, t], [X, Y, t], [X, y, t]], 1.2);
  for (const [a, b] of [[x, y], [X, y], [x, Y], [X, Y]]) ink.line([a, b, 0], [a, b, t], 1.2);
  // room, a little wider than its window
  const a = x - splay;
  const A = X + splay;
  const b = y - 8;
  const B = Y + splay * 0.6;
  ink.poly([[a, b, d], [A, b, d], [A, B, d], [a, B, d]], back, { lamp });
  ink.poly([[a, b, t], [a, b, d], [a, B, d], [a, B, t]], side, { lamp });
  ink.poly([[A, b, d], [A, b, t], [A, B, t], [A, B, d]], side, { lamp });
  ink.poly([[a, b, t], [A, b, t], [A, b, d], [a, b, d]], floor, { lamp });
  ink.poly([[a, B, d], [A, B, d], [A, B, t], [a, B, t]], side, { lamp });
  ink.path([[a, b, d], [A, b, d], [A, B, d], [a, B, d]], 1.2, true);
  for (const [p, q] of [[a, b], [A, b], [a, B], [A, B]] as const) ink.line([p, q, t], [p, q, d], 1.2);
}

/** Stone frame around a hole, with a sill and, if wanted, a small cornice. */
export function surround(ink: Ink, r: Rect, o: { t?: number; sill?: boolean; cornice?: boolean; paint?: Paint } = {}) {
  const { t = 16, sill = true, cornice = false, paint = 'stone' } = o;
  const { x, y, w, h } = r;
  const z = 7;
  ink.box(x - t, y, 0, t, h, z, paint, { ink: 1.4 });
  ink.box(x + w, y, 0, t, h, z, paint, { ink: 1.4 });
  ink.box(x - t, y + h, 0, w + t * 2, t, z, paint, { ink: 1.4 });
  if (cornice) ink.box(x - t - 10, y + h + t, 0, w + t * 2 + 20, 10, 24, paint, { ink: 1.4 });
  if (sill) ink.box(x - t - 8, y - 14, -4, w + t * 2 + 16, 14, 34, paint, { ink: 1.6 });
}

/** One louvred shutter leaf lying open against the wall. */
export function shutter(ink: Ink, x: number, y: number, w: number, h: number, z = 4) {
  const t = 9;
  const f = Math.max(7, w * 0.1);
  ink.box(x, y, z, w, h, t, 'shutter', { side: 'shutterEdge', ink: 1.6 });
  const bays = h > 260 ? 2 : 1;
  const bay = (h - f * (bays + 1)) / bays;
  for (let b = 0; b < bays; b++) {
    const by = y + f + b * (bay + f);
    ink.path([[x + f, by, z + t], [x + w - f, by, z + t], [x + w - f, by + bay, z + t], [x + f, by + bay, z + t]], 1.1, true);
    const n = Math.max(3, Math.round(bay / 11));
    for (let i = 1; i < n; i++) {
      const sy = by + (bay * i) / n;
      ink.poly([[x + f, sy - 3, z + t + 0.4], [x + w - f, sy - 3, z + t + 0.4], [x + w - f, sy, z + t + 3], [x + f, sy, z + t + 3]], 'shutterEdge');
      ink.line([x + f, sy, z + t + 3], [x + w - f, sy, z + t + 3], 0.9);
    }
  }
}

/** Slab, brackets and iron railing. The bars are real, so they throw real stripes on the wall. */
export function balcony(ink: Ink, x0: number, x1: number, y: number, o: { deep?: number; rail?: number; gap?: number; ends?: boolean; slab?: number } = {}) {
  const { deep = 86, rail = 92, gap = 17, ends = true, slab = 15 } = o;
  ink.box(x0, y - slab, 0, x1 - x0, slab, deep, 'stone', { side: 'stoneDark', ink: 1.6 });
  ink.line([x0, y - slab + 5, deep], [x1, y - slab + 5, deep], 1);
  // brackets
  const n = Math.max(2, Math.round((x1 - x0) / 230) + 1);
  for (let i = 0; i < n; i++) {
    const bx = x0 + 26 + ((x1 - x0 - 52 - 14) * i) / (n - 1);
    const top = y - slab;
    const side: P3[] = [[bx, top, 0], [bx, top, deep * 0.78], [bx, top - 8, deep * 0.78], [bx, top - 38, 0]];
    ink.poly([side[3], side[2], side[1], side[0]], 'stoneDark');
    ink.poly(side.map(([, q, r]) => [bx + 14, q, r] as P3), 'stoneDark');
    ink.poly([[bx, top - 38, 0], [bx + 14, top - 38, 0], [bx + 14, top - 8, deep * 0.78], [bx, top - 8, deep * 0.78]], 'stoneDark');
    ink.poly([[bx, top - 8, deep * 0.78], [bx + 14, top - 8, deep * 0.78], [bx + 14, top, deep * 0.78], [bx, top, deep * 0.78]], 'stone');
    ink.path([[bx, top - 38, 0], [bx, top - 8, deep * 0.78], [bx + 14, top - 8, deep * 0.78], [bx + 14, top - 38, 0]], 1.1, true);
  }
  railing(ink, x0 + 4, x1 - 4, y, deep - 7, rail, gap);
  if (ends) for (const x of [x0 + 5, x1 - 8]) {
    for (let z = 10; z < deep - 10; z += gap) bar(ink, x, y, z, rail);
    ink.box(x - 1, y + rail, 0, 5, 5, deep - 4, 'iron', { ink: 0 });
  }
}

const bar = (ink: Ink, x: number, y: number, z: number, h: number, t = 2.6) => {
  const X = x + t, Z = z + t, Y = y + h;
  ink.poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], 'iron');
  ink.poly([[x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]], 'iron');
  ink.poly([[X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]], 'iron');
};

export function railing(ink: Ink, x0: number, x1: number, y: number, z: number, h: number, gap = 17) {
  const n = Math.max(1, Math.round((x1 - x0) / gap));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0 - 2.6) * i) / n;
    bar(ink, x, y, z, h, i % 8 === 0 ? 4.4 : 2.6);
  }
  ink.box(x0 - 3, y + h, z - 2, x1 - x0 + 6, 6, 8, 'iron', { ink: 0 });
  ink.box(x0, y + 9, z, x1 - x0, 3.4, 3, 'iron', { ink: 0 });
  ink.box(x0, y + h - 16, z, x1 - x0, 3, 3, 'iron', { ink: 0 });
}

/** Rainwater pipe with its collars. */
export function pipe(ink: Ink, x: number, y0: number, y1: number) {
  ink.lathe(x, 14, [[y0, 8], [y1, 8]], 'plaster', { sides: 8, ink: 1.4 });
  for (let y = y0 + 90; y < y1 - 40; y += 260) ink.lathe(x, 14, [[y, 10.5], [y + 9, 10.5]], 'stoneDark', { sides: 8, ink: 1.2 });
}

/** Moulded band that runs along the wall. */
export function band(ink: Ink, x0: number, x1: number, y: number, h = 18, d = 10) {
  ink.box(x0, y, 0, x1 - x0, h, d, 'wallTrim', { ink: 1.5 });
  ink.line([x0, y + h * 0.32, d], [x1, y + h * 0.32, d], 1);
}

/** Terracotta pot with a geranium or a small bush. */
export function pot(ink: Ink, x: number, y: number, z: number, s = 1, kind: 'geranium' | 'bush' | 'tall' = 'geranium', seed = 1) {
  ink.lathe(x, z, [[y, 10 * s], [y + 20 * s, 14 * s], [y + 20 * s, 16 * s], [y + 26 * s, 16 * s]], 'roof', { sides: 10, ink: 1.3, capTop: 'roofUnder' });
  const top = y + 26 * s;
  if (kind === 'tall') {
    for (let i = 0; i < 7; i++) {
      const a = -1.1 + i * 0.37 + (chance(seed + i) - 0.5) * 0.2;
      const l = (58 + chance(seed * 3 + i) * 34) * s;
      leaf(ink, [x, top, z], a, l, 8 * s, i % 2 ? 'leafLight' : 'leaf', (i % 3) * 5 - 5);
    }
    return;
  }
  const puffs = kind === 'bush' ? 5 : 6;
  for (let i = 0; i < puffs; i++) {
    const a = (i / puffs) * Math.PI * 2 + seed;
    const r = (kind === 'bush' ? 13 : 12) * s;
    const px = x + Math.cos(a) * r * 1.1;
    const py = top + (kind === 'bush' ? 14 + (i % 2) * 12 : 10 + (i % 3) * 7) * s;
    puff(ink, px, py, z + Math.sin(a) * r * 0.6, r * (0.8 + chance(seed + i) * 0.35), i % 2 ? 'leaf' : 'leafLight', seed + i);
  }
  if (kind === 'geranium')
    for (let i = 0; i < 5; i++) {
      const px = x + (i - 2) * 8 * s + (chance(seed * 7 + i) - 0.5) * 6 * s;
      const py = top + (24 + chance(seed * 5 + i) * 18) * s;
      ink.line([px, top + 8 * s, z + 10 * s], [px, py, z + 10 * s], 1.1);
      puff(ink, px, py, z + 11 * s, 5.4 * s, 'red', seed * 11 + i, 7);
    }
}

function leaf(ink: Ink, from: P3, angle: number, l: number, w: number, paint: Paint, z: number) {
  const ux = Math.sin(angle), uy = Math.cos(angle);
  const at = (t: number, s: number): P3 => [from[0] + ux * l * t + uy * s * w, from[1] + uy * l * t - ux * s * w, from[2] + z + t * 6];
  const outline = [at(0, 0), at(0.35, -1), at(0.7, -0.8), at(1, 0), at(0.7, 0.8), at(0.35, 1)].reverse();
  ink.poly(outline, paint);
  ink.path(outline, 1.2, true);
  ink.line(at(0, 0), at(0.9, 0), 0.8);
}

/** A true disc. */
export function disc(ink: Ink, x: number, y: number, z: number, r: number, paint: Paint, d = 4, n = 22, w = 1.3) {
  const pts = Array.from({ length: n }, (_, i) => new Vector2(x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r));
  ink.extrude(pts, [], z, d, paint, { ink: w, crease: 180 });
}

/** A flat, slightly lumpy disc, the way a hand draws a bush. */
export function puff(ink: Ink, x: number, y: number, z: number, r: number, paint: Paint, seed: number, n = 9) {
  const pts: Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = r * (0.88 + chance(seed * 13 + i) * 0.26);
    pts.push(new Vector2(x + Math.cos(a) * k, y + Math.sin(a) * k));
  }
  ink.extrude(pts, [], z, 5, paint, { ink: 1.2, crease: 180 });
}

// The name on the roof: letters of Mattone Black cut in sheet metal, on a scaffold, as on the roofs of Milan.
import { Vector2 } from 'three';
import glyphs from './glyphs.json';
import { Ink } from './ink';
import type { Paint } from './paints';

export type Letter = { char: string; x: number; baseline: number; size: number };

type Glyph = { w: number; c: number[][] };
const table = glyphs.glyphs as Record<string, Glyph>;

const area = (p: Vector2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a.x * b.y - b.x * a.y; }, 0) / 2;

/** One letter or digit, pushed out of the wall by `d`. `x` is its left edge, `y` its baseline. */
export function letter(ink: Ink, char: string, x: number, y: number, size: number, z: number, d: number, paint: Paint, o: { side?: Paint; lamp?: number; ink?: number } = {}) {
  const g = table[char];
  if (!g) return;
  const k = size / glyphs.em;
  const rings = g.c.map((c) => {
    const pts: Vector2[] = [];
    for (let i = 0; i < c.length; i += 2) pts.push(new Vector2(x + c[i] * k, y + c[i + 1] * k));
    return pts;
  });
  // Contours that turn the same way as the biggest one are outlines, the others are holes in it.
  const sorted = rings.map((p) => ({ p, a: area(p) })).sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
  const way = Math.sign(sorted[0].a);
  const solids = sorted.filter((r) => Math.sign(r.a) === way);
  const holes = sorted.filter((r) => Math.sign(r.a) !== way);
  solids.forEach((s, i) => ink.extrude(s.p, i === 0 ? holes.map((h) => h.p) : [], z, d, paint, { side: o.side, lamp: o.lamp, ink: o.ink ?? 1.5, crease: 24 }));
}

export const letterWidth = (char: string, size: number) => ((table[char]?.w ?? 0) * size) / glyphs.em;
export const capHeight = (size: number) => (glyphs.cap * size) / glyphs.em;

/** Letters plus the iron that holds them. `foot` is where the legs meet the roof. */
export function sign(ink: Ink, letters: Letter[], foot: number, z: number, lamp: number) {
  const rows = new Map<number, Letter[]>();
  for (const l of letters) rows.set(l.baseline, [...(rows.get(l.baseline) ?? []), l]);
  const lines = [...rows.values()].sort((a, b) => b[0].baseline - a[0].baseline);
  for (const row of lines) for (const l of row) letter(ink, l.char, l.x, l.baseline, l.size, z, l.size * 0.13, 'sign', { side: 'signSide', lamp, ink: 1.6 });

  const left = Math.min(...letters.map((l) => l.x));
  const right = Math.max(...letters.map((l) => l.x + letterWidth(l.char, l.size)));
  const size = letters[0].size;
  const cap = capHeight(size);
  const back = z - 12;
  const small = size < 90;
  const t = Math.max(small ? 2 : 3, size * 0.022);
  const beam = (y: number, x0 = left - 8, x1 = right + 8) => ink.box(x0, y, back, x1 - x0, t, t, 'iron', { ink: 0 });
  for (const row of lines) {
    const x1 = Math.max(...row.map((l) => l.x + letterWidth(l.char, l.size))) + 8;
    const b = row[0].baseline;
    beam(b - t, left - 8, x1);
    if (!small) for (const k of [0.32, 0.78]) beam(b + cap * k, left - 8, x1);
  }
  const top = lines[0][0].baseline + cap * 0.82;
  const span = right - left;
  const n = Math.max(small ? 4 : 3, Math.round(span / 150));
  for (let i = 0; i <= n; i++) {
    const x = left + (span * i) / n - t / 2;
    // On a two-line sign the short line does not reach every post.
    const reach = lines.length > 1 && x > Math.max(...lines[0].map((l) => l.x + letterWidth(l.char, l.size))) ? lines[1][0].baseline + cap * 0.82 : top;
    ink.box(x, foot - 30, back - 2, t, reach - foot + 30, t, 'iron', { ink: 0 });
    // A stay runs back to the roof behind each post.
    ink.line([x + t / 2, reach - cap * 0.3, back], [x + t / 2, foot - 6, back - 120], t * 0.7);
    if (i < n) {
      const nx = left + (span * (i + 1)) / n;
      const low = lines[lines.length - 1][0].baseline - t;
      ink.line([x + t / 2, foot, back], [nx, low, back], t * 0.6);
      ink.line([nx, foot, back], [x + t / 2, low, back], t * 0.6);
    }
  }
}

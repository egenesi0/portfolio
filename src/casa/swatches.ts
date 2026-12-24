// Palettes: how the awning finds one, and how one paints the house. No drawing in here.
import { oklch } from './colour';
import type { Paint } from './paints';

export type Swatch = { l: number; c: number; h: number; hex: string };

/** Hue steps of the usual harmonies. */
const HARMONY = [
  [0, 24, 48, 72, 96],
  [0, 30, 180, 210, 60],
  [0, 120, 240, 30, 150],
  [0, 18, 36, 180, 200],
  [0, 150, 210, 180, 30],
];

/** Two greens close to the ones this site has always had, and three warm friends. */
export const START: Swatch[] = [[0.8, 0.1, 151], [0.36, 0.06, 158], [0.82, 0.15, 80], [0.62, 0.18, 33], [0.93, 0.05, 90]].map(([l, c, h]) => ({ l, c, h, hex: oklch(l, c, h) }));

export function mixUp(): Swatch[] {
  const base = Math.random() * 360;
  const steps = HARMONY[Math.floor(Math.random() * HARMONY.length)];
  const light = [0.86, 0.75, 0.64, 0.52, 0.38];
  if (Math.random() > 0.5) light.reverse();
  return steps.map((s, i) => {
    const h = (base + s) % 360;
    const l = light[i] + (Math.random() - 0.5) * 0.05;
    const c = 0.07 + Math.random() * 0.1;
    return { l, c, h, hex: oklch(l, c, h) };
  });
}
/** Colours for the whole house from one palette. Lightness is fixed, so text on the wall always reads. */
export function housePaint(p: Swatch[]) {
  const by = [...p].sort((a, b) => b.c - a.c);
  const [a, b, c] = by;
  const d = p.find((s) => ![a, b, c].includes(s)) ?? c;
  const night = (h: number, l: number, k = 0.09) => oklch(l, k, h);
  const wall = { day: oklch(0.82, 0.14, a.h), night: night(a.h, 0.42) };
  const sky = { day: oklch(0.82, 0.09, b.h), night: night(b.h, 0.28, 0.07) };
  return {
    wall, sky,
    paints: {
      wall: [wall.day, oklch(0.7, 0.13, a.h), wall.night, night(a.h, 0.35), oklch(0.83, 0.12, a.h)],
      wallTrim: [oklch(0.92, 0.07, a.h), oklch(0.8, 0.09, a.h), night(a.h, 0.51), night(a.h, 0.4), oklch(0.89, 0.09, a.h)],
      plaster: [oklch(0.74, 0.12, a.h - 24), oklch(0.63, 0.12, a.h - 24), night(a.h - 24, 0.43), night(a.h - 24, 0.35), oklch(0.77, 0.12, a.h - 24)],
      roof: [oklch(0.62, 0.17, c.h), oklch(0.5, 0.15, c.h), night(c.h, 0.42, 0.1), night(c.h, 0.33, 0.09), oklch(0.68, 0.16, c.h)],
      roofLight: [oklch(0.69, 0.16, c.h), oklch(0.56, 0.15, c.h), night(c.h, 0.47, 0.1), night(c.h, 0.37, 0.09), oklch(0.74, 0.15, c.h)],
      shutter: [oklch(0.45, 0.1, d.h), oklch(0.35, 0.08, d.h), night(d.h, 0.34, 0.06), night(d.h, 0.27, 0.05), oklch(0.52, 0.1, d.h)],
      shutterEdge: [oklch(0.53, 0.1, d.h), oklch(0.41, 0.08, d.h), night(d.h, 0.4, 0.06), night(d.h, 0.32, 0.05), oklch(0.6, 0.1, d.h)],
      signSide: [oklch(0.53, 0.1, d.h), oklch(0.41, 0.08, d.h), oklch(0.62, 0.13, 50), oklch(0.5, 0.11, 45), oklch(0.7, 0.14, 55)],
      skyFar: [oklch(0.77, 0.09, b.h), oklch(0.77, 0.09, b.h), night(b.h, 0.32, 0.07), night(b.h, 0.32, 0.07), night(b.h, 0.32, 0.07)],
      skyNear: [oklch(0.71, 0.09, b.h), oklch(0.71, 0.09, b.h), night(b.h, 0.25, 0.07), night(b.h, 0.25, 0.07), night(b.h, 0.25, 0.07)],
      cloud: [oklch(0.9, 0.05, b.h), oklch(0.9, 0.05, b.h), night(b.h, 0.36, 0.06), night(b.h, 0.36, 0.06), night(b.h, 0.36, 0.06)],
    } satisfies Partial<Record<Paint, [string, string, string, string, string]>>,
  };
}

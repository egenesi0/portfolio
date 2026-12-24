// Milan behind the roof: Torre Velasca, the Duomo, the Pirelli tower, Torre Branca, the tower in Porta Nuova.
// Flat shapes, far away, no ink. They only move because you do.
import { Ink, type P3 } from './ink';
import type { Paint } from './paints';
import { chance, disc, type Rect } from './parts';
import { capHeight, letterWidth, type Letter } from './sign';
import { EYE } from './stage';

const FAR = -950;
const NEAR = -620;
const BAR = 64; // the menu covers this much of the sky
const MAST = 0.565; // where the Torre Branca stands, as a part of the width

/** `quiet` are the boxes of text in the sky, and `name` the letters on the roof. The moon and the stars stay clear of the words. */
export function skyline(width: number, foot: number, quiet: Rect[], name: Letter[]) {
  const ink = new Ink();
  const phone = width < 760;
  const s = phone ? 0.62 : 1;
  // Things far away look smaller, so spread them wider than the page.
  const X = (t: number, z: number) => width / 2 + (t - 0.5) * width * (1 - z / EYE);
  const base = foot - 160;
  const quad = (x0: number, y0: number, x1: number, y1: number, z: number, paint: Paint) =>
    ink.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], paint);
  const shape = (pts: [number, number][], z: number, paint: Paint) => ink.poly(pts.map(([x, y]) => [x, y, z] as P3), paint);

  // roofs in the middle distance
  let x = X(-0.12, NEAR);
  const end = X(1.12, NEAR);
  for (let i = 0; x < end; i++) {
    const w = (70 + chance(i * 5.3) * 130) * s;
    const h = foot + (6 + chance(i * 2.9) * 62) * s;
    quad(x, base, x + w, h, NEAR, 'skyNear');
    if (chance(i * 7.7) > 0.45) shape([[x - 4, h], [x + w + 4, h], [x + w * 0.78, h + 20 * s], [x + w * 0.22, h + 20 * s]], NEAR, 'skyNear');
    if (chance(i * 3.3) > 0.5) quad(x + w * 0.6, h, x + w * 0.6 + 9 * s, h + 38 * s, NEAR, 'skyNear');
    x += w;
  }

  velasca(X(phone ? 0.2 : 0.17, FAR), 330 * s);
  duomo(X(phone ? 0.62 : 0.405, FAR), 1.02 * s);
  if (!phone) {
    pirelli(X(0.655, FAR), 330);
    branca(X(MAST, FAR), 300);
  }
  portaNuova(X(phone ? 0.93 : 0.85, FAR), 400 * s);

  /** Is this point of the sky away from the words, seen from the top of the page? */
  function clear(sx: number, sy: number, z: number, room: number) {
    const k = EYE / (EYE - z);
    const px = width / 2 + (sx - width / 2) * k;
    const py = -innerHeight / 2 + (sy + innerHeight / 2) * k;
    return !quiet.some((q) => px > q.x - room && px < q.x + q.w + room && py > q.y - room && py < q.y + q.h + room);
  }

  /**
   * Where the name takes two lines the moon hangs beside the short one. Elsewhere it is above the city, under the bar
   * and over the name, lower if words are in the way. A sky with no room for it has no moon.
   */
  function moonrise(): [number, number] {
    const z = FAR - 80;
    const k = EYE / (EYE - z);
    /** From a place on the page to the place in the sky that shows up there. */
    const sky = (px: number, py: number): [number, number] => [width / 2 + (px - width / 2) / k, -innerHeight / 2 + (py + innerHeight / 2) / k];
    const line = Math.max(...name.map((l) => l.baseline));
    const short = name.filter((l) => l.baseline === line);
    if (short.length && short.length < name.length) {
      const end = Math.max(...short.map((l) => l.x + letterWidth(l.char, l.size)));
      const px = (end + width) / 2;
      const py = line + capHeight(short[0].size) * 0.42;
      return sky(px, py);
    }
    const r = radius * k;
    const seen = (y: number) => -innerHeight / 2 + (y + innerHeight / 2) * k;
    const px = width / 2 + (X(phone ? 0.84 : MAST, FAR) - (phone ? 0 : radius + 32) - width / 2) * k; // beside the mast, so nothing cuts it
    let py = Math.min(seen(foot + (phone ? 330 : 520)), -BAR - r - 12);
    const low = name.length ? line + capHeight(name[0].size) + r + 12 : seen(foot + 60);
    while (py > low && !clear(...sky(px, py), z, r + 16)) py -= 20;
    return sky(px, py > low ? py : r * 3);
  }

  function velasca(cx: number, h: number) {
    const w = h * 0.2;
    const p: Paint = 'skyFar';
    const waist = foot + h * 0.6;
    const flare = foot + h * 0.7;
    quad(cx - w, base, cx + w, waist, FAR, p);
    shape([[cx - w, waist], [cx + w, waist], [cx + w * 1.42, flare], [cx - w * 1.42, flare]], FAR, p);
    quad(cx - w * 1.42, flare, cx + w * 1.42, foot + h * 0.96, FAR, p);
    shape([[cx - w * 1.1, foot + h * 0.96], [cx + w * 1.1, foot + h * 0.96], [cx + w * 0.8, foot + h * 1.03], [cx - w * 0.8, foot + h * 1.03]], FAR, p);
    quad(cx - 2, foot + h, cx + 2, foot + h * 1.16, FAR, p);
    // the ribs outside the walls
    for (let i = 0; i < 7; i++) {
      const t = -1 + (i / 6) * 2;
      quad(cx + w * 1.36 * t - 1.6, flare + 4, cx + w * 1.36 * t + 1.6, foot + h * 0.94, FAR + 1, 'skyNear');
      quad(cx + w * 0.92 * t - 1.4, foot, cx + w * 0.92 * t + 1.4, waist - 6, FAR + 1, 'skyNear');
    }
  }

  function duomo(cx: number, k: number) {
    const p: Paint = 'skyFar';
    const half = 172 * k;
    shape([[cx - half, base], [cx + half, base], [cx + half, foot + 40 * k], [cx, foot + 118 * k], [cx - half, foot + 40 * k]], FAR, p);
    for (let i = 0; i < 13; i++) {
      const t = -1 + i / 6;
      const px = cx + half * t;
      const top = foot + (40 + (1 - Math.abs(t)) * 78) * k;
      const tall = (i % 2 ? 40 : 62) * k;
      shape([[px - 6 * k, top - 14 * k], [px + 6 * k, top - 14 * k], [px, top + tall]], FAR, p);
    }
    // the tall spire with the Madonnina
    shape([[cx - 24 * k, foot + 100 * k], [cx + 24 * k, foot + 100 * k], [cx + 11 * k, foot + 168 * k], [cx - 11 * k, foot + 168 * k]], FAR, p);
    shape([[cx - 9 * k, foot + 166 * k], [cx + 9 * k, foot + 166 * k], [cx, foot + 268 * k]], FAR, p);
    quad(cx - 1.6 * k, foot + 255 * k, cx + 1.6 * k, foot + 280 * k, FAR, p);
  }

  function pirelli(cx: number, h: number) {
    const w = 64;
    shape([[cx - w, base], [cx + w, base], [cx + w * 0.93, foot + h], [cx - w * 0.93, foot + h]], FAR, 'skyFar');
    quad(cx - w * 0.84, foot + h, cx + w * 0.84, foot + h + 7, FAR, 'skyFar');
    for (const t of [-0.34, 0.34]) shape([[cx + w * t - 7, foot], [cx + w * t + 7, foot], [cx + w * t + 3, foot + h - 8], [cx + w * t - 3, foot + h - 8]], FAR + 1, 'skyNear');
  }

  function branca(cx: number, h: number) {
    shape([[cx - 11, base], [cx + 11, base], [cx + 6, foot + h * 0.86], [cx - 6, foot + h * 0.86]], FAR, 'skyFar');
    shape([[cx - 8, foot + h * 0.84], [cx + 8, foot + h * 0.84], [cx + 17, foot + h * 0.88], [cx - 17, foot + h * 0.88]], FAR, 'skyFar');
    quad(cx - 17, foot + h * 0.88, cx + 17, foot + h * 0.915, FAR, 'skyFar');
    quad(cx - 1.4, foot + h * 0.91, cx + 1.4, foot + h * 1.08, FAR, 'skyFar');
  }

  function portaNuova(cx: number, h: number) {
    const w = h * 0.13;
    shape([[cx - w, base], [cx + w, base], [cx + w, foot + h * 0.56], [cx + w * 0.62, foot + h * 0.68], [cx - w * 0.3, foot + h * 0.74], [cx - w, foot + h * 0.66]], FAR, 'skyFar');
    shape([[cx - w * 0.4, foot + h * 0.7], [cx + w * 0.3, foot + h * 0.7], [cx, foot + h * 1.08]], FAR, 'skyFar');
    quad(cx + w * 1.5, base, cx + w * 3.1, foot + h * 0.44, FAR, 'skyFar');
    quad(cx - w * 2.9, base, cx - w * 1.4, foot + h * 0.36, FAR, 'skyFar');
    // the two towers with trees on every balcony
    for (const [bx, bh] of [[cx + w * 2.3, 0.44], [cx - w * 2.15, 0.36]] as const)
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1;
        disc(ink, bx + side * w * (0.72 + chance(i * 3 + bx) * 0.12), foot + h * bh * (0.12 + (i / 14) * 0.88), FAR + 1, (5 + chance(i + bx) * 5) * s, 'skyFar', 1, 9, 0);
      }
  }

  // two long clouds
  const cloud = (cx: number, y: number, k: number) => {
    const z = FAR - 60;
    const parts: [number, number, number][] = [[-92, 0, 26], [-52, 14, 38], [4, 20, 46], [58, 8, 34], [98, -2, 22]];
    for (const [dx, dy, r] of parts) disc(ink, cx + dx * k, y + dy * k, z, r * k, 'cloud', 1, 26, 0);
    quad(cx - 118 * k, y - 26 * k, cx + 120 * k, y, z + 1, 'cloud');
    for (const e of [-118, 120]) disc(ink, cx + e * k, y - 13 * k, z, 13 * k, 'cloud', 1, 18, 0);
  };
  const radius = phone ? 30 : 56;
  const [mx, my] = moonrise();
  if (phone) cloud(my < foot + 310 ? mx - 104 : X(0.88, FAR), foot + 236, 0.66); // a low moon looks out from behind it
  else {
    cloud(X(0.455, FAR), foot + 316, 0.86);
    cloud(X(0.655, FAR), foot + 470, 1.1);
  }

  // the moon waits below the roofs until evening, and the stars come out a few at a time
  const face = new Ink();
  disc(face, mx, my, FAR - 80, radius, 'moon', 1, 40, 0);
  const turns = Array.from({ length: 5 }, () => new Ink());
  for (let i = 0; i < (phone ? 22 : 60); i++) {
    const sx = X(chance(i * 1.3) * 1.04 - 0.02, FAR);
    const sy = foot + 120 + chance(i * 4.1) * 640;
    const r = 1.6 + chance(i * 9.7) * 2.6;
    if (!clear(sx, sy, FAR - 100, 14)) continue;
    const z = FAR - 100;
    turns[i % turns.length].poly([[sx, sy - r, z], [sx + r, sy, z], [sx, sy + r, z], [sx - r, sy, z]], 'moon');
  }
  const group = ink.build();
  const moon = face.build();
  const stars = turns.map((t) => t.build());
  group.add(moon, ...stars);
  return {
    group,
    /** 0 is noon, 1 is midnight. */
    hour(n: number) {
      const t = Math.min(1, Math.max(0, (n - 0.2) / 0.8));
      moon.visible = t > 0;
      moon.position.y = -620 * (1 - t) ** 2;
      stars.forEach((s, i) => (s.visible = n > 0.5 + i * 0.1));
    },
  };
}

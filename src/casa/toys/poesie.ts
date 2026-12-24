// poesie: a desk at night. Pull the lamp, a poem writes itself in the terminal, then leaves by the window as a paper plane.
import { Group, Vector3 } from 'three';
import { Ink, type P3 } from '../ink';
import { chance, disc } from '../parts';
import { clamp, mix, Spring } from '../springs';
import type { Setting, Toy } from './toy';

export function poesie({ win, stage, still, signal }: Setting): Toy {
  const group = new Group();
  const { x, y, w, h } = win;
  const s = w / 320;
  const desk = y + h * 0.24;
  const ink = new Ink();
  ink.lamp = win.lamp;
  ink.box(x - 40, desk - 12, -178, w + 80, 12, 140, 'wood', { ink: 1.6 });
  ink.box(x + w * 0.1, y - 8, -150, 10 * s, desk - y - 4, 10, 'wood', { ink: 1.3 });
  ink.box(x + w * 0.86, y - 8, -150, 10 * s, desk - y - 4, 10, 'wood', { ink: 1.3 });
  // books
  (['red', 'stripe1', 'yellow'] as const).forEach((p, i) => ink.box(x + w * 0.04 + i * 5 * s, desk + i * 13 * s, -140, (92 - i * 12) * s, 13 * s, 60, p, { ink: 1.3 }));
  // laptop, seen from the front, with a terminal open
  const lw = 156 * s;
  const lh = 104 * s;
  const lx = x + w * 0.63 - lw / 2;
  const lz = -96;
  ink.box(lx - 6 * s, desk, lz, lw + 12 * s, 7 * s, 62, 'stoneDark', { ink: 1.4 });
  ink.box(lx, desk + 6 * s, lz - 6, lw, lh, 6, 'robot', { ink: 1.6 });
  ink.poly([[lx + 7, desk + 13 * s, lz + 0.5], [lx + lw - 7, desk + 13 * s, lz + 0.5], [lx + lw - 7, desk + lh, lz + 0.5], [lx + 7, desk + lh, lz + 0.5]], 'screen', { lamp: 0 });
  group.add(ink.build());

  // verses: strokes, not words. The poems are on their own site.
  const verses: { g: Group; w: number }[] = [];
  const widths = [0.62, 0.44, 0.7, 0.34, 0, 0.56, 0.4];
  widths.forEach((k, i) => {
    if (!k) return;
    const g = new Group();
    const l = new Ink();
    const vw = (lw - 34) * k;
    const vh = 4.4 * s;
    // a few words per line
    let at = 0;
    for (let j = 0; at < vw; j++) {
      const word = Math.min(vw - at, (10 + chance(i * 9 + j) * 22) * s);
      l.poly([[at, 0, 0], [at + word, 0, 0], [at + word, vh, 0], [at, vh, 0]], 'led', { lamp: 0 });
      at += word + 5 * s;
    }
    g.add(l.build());
    g.position.set(lx + 16, desk + lh - (17 + i * 11.4) * s, lz + 1);
    group.add(g);
    verses.push({ g, w: vw });
  });
  const cursor = new Group();
  const cu = new Ink();
  cu.poly([[0, 0, 0], [5 * s, 0, 0], [5 * s, 8 * s, 0], [0, 8 * s, 0]], 'led', { lamp: 0 });
  cursor.add(cu.build());
  group.add(cursor);

  // hanging lamp with its cord
  const lamp = new Group();
  const la = new Ink();
  la.lamp = win.lamp;
  la.line([0, 0, 0], [0, 80 * s, 0], 2);
  la.lathe(0, 0, [[-34 * s, 46 * s], [-4 * s, 14 * s], [6 * s, 8 * s]], 'shutter', { sides: 18, ink: 1.5 });
  la.lathe(0, 0, [[-46 * s, 5 * s], [-38 * s, 11 * s], [-30 * s, 9 * s]], 'yellow', { sides: 12, ink: 1.2 });
  la.line([26 * s, -32 * s, 14], [26 * s, -84 * s, 14], 1.4);
  disc(la, 26 * s, -88 * s, 12, 5 * s, 'red', 5, 12, 1.2);
  lamp.add(la.build());
  lamp.position.set(x + w * 0.2, y + h - 66 * s, -84);
  group.add(lamp);

  // the plane
  const plane = new Group();
  const p = new Ink();
  const nose: P3 = [34, 2, 0];
  p.tri(nose, [-26, 6, -20], [-22, 3, 0], 'paper');
  p.tri(nose, [-22, 3, 0], [-26, 6, 20], 'paper');
  p.tri(nose, [-22, 3, 0], [-26, 6, -20], 'white');
  p.tri(nose, [-26, 6, 20], [-22, 3, 0], 'white');
  p.tri(nose, [-22, 3, 0], [-24, -11, 0], 'paper');
  p.tri(nose, [-24, -11, 0], [-22, 3, 0], 'white');
  for (const [a, b] of [[nose, [-26, 6, -20]], [nose, [-26, 6, 20]], [nose, [-22, 3, 0]], [nose, [-24, -11, 0]], [[-22, 3, 0], [-26, 6, 20]], [[-22, 3, 0], [-26, 6, -20]], [[-22, 3, 0], [-24, -11, 0]]] as [P3, P3][]) p.line(a, b, 1.4);
  plane.add(p.build());
  plane.visible = false;
  group.add(plane);

  const cord = win.el.querySelector<HTMLButtonElement>('[data-lamp]')!;
  const swing = new Spring(0, 0, 46, 2.6);
  const drop = new Spring(0, 0, 300, 16);
  let on = cord.getAttribute('aria-pressed') === 'true'; // the lamp may be on from before the house was built again
  let t = on ? 99 : 0;
  let flight = on ? 1 : -1;
  let lift = 0;
  cord.addEventListener('click', () => {
    on = !on;
    cord.setAttribute('aria-pressed', String(on));
    if (!still) {
      swing.v += 1.7;
      drop.v = -260;
    }
    if (on) {
      t = still ? 99 : 0;
      flight = -1;
      plane.visible = false;
    }
    win.el.dispatchEvent(new CustomEvent('told', { detail: { state: on ? 'on' : 'off' } }));
    stage.wake();
  }, { signal });

  const path = (k: number) => {
    // out of the window, a wide turn in front of the wall, then up and away
    const a = new Vector3(lx + lw / 2, desk + lh * 0.7, -70);
    const b = new Vector3(x + w * 0.62, y + h * 0.62, 150);
    const c = new Vector3(x + w * 2.4, y + h * 0.36, 330);
    const d = new Vector3(x + w * 4.6, y + h * 2.1, 240);
    const u = 1 - k;
    return new Vector3()
      .addScaledVector(a, u ** 3).addScaledVector(b, 3 * u * u * k).addScaledVector(c, 3 * u * k * k).addScaledVector(d, k ** 3);
  };

  return {
    group,
    glow: () => (on ? 1 : 0),
    step(dt, now) {
      const a = swing.step(dt);
      drop.step(dt);
      lift = drop.x;
      lamp.rotation.z = swing.x * 0.35;
      lamp.position.y = y + h - 66 * s + lift * 0.4;
      if (on) t += dt;
      // about a line every six tenths of a second
      let left = on ? t * 1.55 : 0;
      let end = { x: lx + 16, y: verses[0].g.position.y };
      for (const v of verses) {
        const k = clamp(left);
        v.g.scale.x = Math.max(0.0001, k);
        v.g.visible = k > 0;
        if (k > 0) end = { x: v.g.position.x + v.w * k + 5 * s, y: v.g.position.y };
        left -= 1;
      }
      cursor.position.set(end.x, end.y - 2 * s, lz + 1.2);
      cursor.visible = still || now % 1.06 < 0.62;
      if (on && !still && flight < 0 && t > verses.length / 1.55 + 0.9) flight = 0;
      if (flight >= 0 && flight < 1) {
        flight = Math.min(1, flight + dt / 3.4);
        const k = mix(flight, flight * flight, 0.35);
        const here = path(k);
        const next = path(Math.min(1, k + 0.01));
        plane.visible = flight < 1;
        plane.position.copy(here);
        const dir = next.sub(here);
        plane.rotation.set(Math.sin(now * 2.4) * 0.25, -Math.atan2(dir.z, dir.x) * 0.7, Math.atan2(dir.y, Math.hypot(dir.x, dir.z)));
        const grow = clamp(flight * 6);
        plane.scale.setScalar(Math.max(0.05, grow) * 1.25);
      } else if (flight >= 1) plane.visible = false;
      return a || !still;
    },
  };
}

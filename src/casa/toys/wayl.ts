// WAYL: a record player, two speakers and the small server that writes down what you play.
import { Group } from 'three';
import { Ink } from '../ink';
import { disc } from '../parts';
import { Spring } from '../springs';
import { play } from '../music';
import type { Setting, Toy } from './toy';

/** The music, and how long the needle has been in the groove. A record goes on playing while the house is built again. */
let stop: (() => void) | null = null;
let played = 0;

export function wayl({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const { x, y, w, h } = win;
  const lamp = win.lamp;
  const s = Math.min(w / 600, h / 470);
  const top = y + h * 0.3; // the sideboard
  const back = new Ink();
  back.lamp = lamp;
  back.box(x - 40, y - 8, -176, w + 80, top - y + 8, 128, 'wood', { ink: 1.6 });
  for (let i = 1; i < 4; i++) back.line([x - 40 + ((w + 80) * i) / 4, y, -47], [x - 40 + ((w + 80) * i) / 4, top - 8, -47], 1.3);
  for (let i = 0; i < 4; i++) disc(back, x - 40 + ((w + 80) * (i + 0.5)) / 4, top - 26 * s, -50, 4.5 * s, 'yellow', 6, 12);
  // sleeves leaning in the open bay
  const bay = x + w * 0.62;
  (['blue', 'red', 'stripe1', 'yellow', 'white', 'stripe4', 'blue', 'stripe2', 'orange'] as const).forEach((p, i) => {
    back.box(bay + i * 13 * s, y - 6, -120, 9 * s, (top - y) * (0.66 + (i % 3) * 0.05), 76, p, { ink: 1 });
  });

  // speakers
  const cones: Group[] = [];
  const sw = 92 * s;
  const sh = 176 * s;
  for (const cx of phone ? [x + w * 0.86] : [x + sw * 0.72, x + w - sw * 0.72]) {
    back.box(cx - sw / 2, top, -150, sw, sh, 84, 'wood', { ink: 1.7 });
    back.poly([[cx - sw / 2 + 6, top + 6, -65.4], [cx + sw / 2 - 6, top + 6, -65.4], [cx + sw / 2 - 6, top + sh - 6, -65.4], [cx - sw / 2 + 6, top + sh - 6, -65.4]], 'robot');
    for (const [cy, r] of [[sh * 0.34, sw * 0.36], [sh * 0.78, sw * 0.17]]) {
      const cone = new Group();
      const c = new Ink();
      c.lamp = lamp;
      disc(c, 0, 0, 0, r, 'stoneDark', 3, 26, 1.4);
      disc(c, 0, 0, 3, r * 0.42, 'robot', 3, 20, 1.2);
      cone.add(c.build());
      cone.position.set(cx, top + cy, -65);
      group.add(cone);
      cones.push(cone);
    }
  }

  // the player, standing up so you can see the record turn
  const cx = x + w * (phone ? 0.36 : 0.415);
  const r = 112 * s;
  const cy = top + r * 1.17;
  back.box(cx - r * 1.2, top, -130, r * 2.75, r * 2.34, 46, 'white', { ink: 1.9 });
  back.box(cx + r * 1.16, top + r * 0.18, -84, r * 0.2, r * 0.2, 6, 'stoneDark', { ink: 1.2 });
  disc(back, cx, cy, -84, r * 1.06, 'stoneDark', 4, 44, 1.5);
  group.add(back.build());

  const record = new Group();
  const d = new Ink();
  d.lamp = 0;
  disc(d, 0, 0, 0, r, 'vinyl', 4, 48, 1.4);
  for (const k of [0.9, 0.8, 0.7, 0.6, 0.5]) {
    const n = 40;
    d.path(Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.2832) * r * k, Math.sin((i / n) * 6.2832) * r * k, 4.6]), 0.7, true);
  }
  // two wedges of light, so that you can tell it is turning
  for (const a0 of [0.5, 0.5 + Math.PI]) {
    const at = (a: number, q: number) => [Math.cos(a) * r * q, Math.sin(a) * r * q, 4.8] as [number, number, number];
    d.poly([at(a0, 0.4), at(a0, 0.96), at(a0 + 0.14, 0.96), at(a0 + 0.28, 0.94), at(a0 + 0.28, 0.4)], 'vinylShine');
  }
  disc(d, 0, 0, 4, r * 0.36, 'leafLight', 2, 30, 1.4);
  disc(d, 0, 0, 6, r * 0.045, 'vinyl', 2, 10, 1);
  d.box(-r * 0.2, r * 0.13, 6, r * 0.4, r * 0.07, 0.6, 'vinyl', { ink: 0 });
  d.box(-r * 0.13, -r * 0.2, 6, r * 0.26, r * 0.045, 0.6, 'vinyl', { ink: 0 });
  record.add(d.build());
  record.position.set(cx, cy, -80);
  group.add(record);

  const arm = new Group();
  const a = new Ink();
  a.lamp = lamp;
  disc(a, 0, 0, 0, r * 0.13, 'stoneDark', 12, 18, 1.4);
  a.box(-r * 0.028, -r * 1.12, 12, r * 0.056, r * 1.3, 6, 'stone', { ink: 1.3 });
  a.box(-r * 0.075, -r * 1.24, 11, r * 0.15, r * 0.2, 9, 'red', { ink: 1.3 });
  arm.add(a.build());
  arm.position.set(cx + r * 1.27, cy + r * 0.78, -84);
  group.add(arm);

  // the server: a small box with lights
  const lights: Group[] = [];
  const srv = new Ink();
  srv.lamp = lamp;
  const sx = phone ? x + w * 0.76 : x + w * 0.7;
  if (!phone) {
    srv.box(sx - 34 * s, top, -140, 68 * s, 104 * s, 80, 'robot', { ink: 1.6 });
    for (let i = 0; i < 4; i++) srv.box(sx - 27 * s, top + (14 + i * 21) * s, -60, 54 * s, 14 * s, 3, 'stoneDark', { ink: 1.1 });
  }
  group.add(srv.build());
  if (!phone)
    for (let i = 0; i < 4; i++) {
      const g = new Group();
      const l = new Ink();
      disc(l, 0, 0, 0, 3.4 * s, 'led', 3, 10, 1);
      g.add(l.build());
      g.position.set(sx + 19 * s, top + (21 + i * 21) * s, -56);
      group.add(g);
      lights.push(g);
    }

  const button = win.el.querySelector<HTMLButtonElement>('[data-play]')!;
  let on = !!stop;
  const speed = new Spring(+on, +on, 14, 7);
  const reach = new Spring(on ? -0.42 : 0.2, on ? -0.42 : 0.2, 40, 11);
  const inward = () => (still ? 0 : Math.min(0.24, played * 0.0016)); // the needle follows the groove
  const set = (v: boolean) => {
    if (v === on) return;
    on = v;
    button.toggleAttribute('data-on', on);
    speed.to = on ? 1 : 0;
    reach.to = on ? -0.42 : 0.2;
    if (on) played = 0;
    else reach.x -= inward(); // the arm lifts from where the needle was
    if (still) reach.set(reach.to);
    stop?.();
    stop = on ? play() : null;
    if (on) win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'played', at: new Date() } }));
    stage.wake();
  };
  button.addEventListener('click', () => set(!on), { signal });
  document.addEventListener('visibilitychange', () => document.hidden && set(false), { signal });

  let t = 0;
  return {
    group,
    glow: () => (on ? 1 : 0),
    step(dt, now) {
      const a1 = speed.step(dt);
      const a2 = reach.step(dt);
      t += dt * speed.x;
      if (on) played += dt;
      if (!still) record.rotation.z = -t * 3.49; // 33 and a third
      arm.rotation.z = reach.x - (on ? inward() : 0);
      const beat = on && !still ? Math.max(0, 1 - ((now * 1.4) % 1) * 3.2) : 0;
      cones.forEach((c, i) => (c.position.z = -65 + beat * (i % 2 ? 2 : 6)));
      lights.forEach((l, i) => (l.visible = i === 0 || (on && Math.sin(now * (5 + i * 2.7) + i) > -0.2)));
      return a1 || a2 || (on && !still);
    },
    quit: () => set(false),
  };
}

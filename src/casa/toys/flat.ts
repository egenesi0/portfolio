// Elisa's own flat: a French window, plants, a coffee pot, and a cat on the railing that watches you.
import { Group } from 'three';
import { Ink } from '../ink';
import { disc, pot, puff } from '../parts';
import { clamp, Spring } from '../springs';
import type { Setting, Toy } from './toy';

export function flat({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const { x, y, w, h } = win;
  const s = phone ? 0.8 : 1;
  const ink = new Ink();
  ink.lamp = win.lamp;
  // two glazed door leaves, folded back into the room
  for (const side of [0, 1]) {
    const lx = side ? x + w - 13 : x + 3;
    ink.box(lx, y, -30 - w * 0.36, 10, h, w * 0.36, 'white', { ink: 1.4 });
  }
  // shelf with books, a plant and a picture
  const shelf = y + h * 0.58;
  ink.box(x + w * 0.14, shelf - 8, -186, w * 0.72, 8, 44, 'wood', { ink: 1.4 });
  const books = ['red', 'blue', 'white', 'stripe1', 'yellow', 'orange', 'blue', 'stripe2'] as const;
  let bx = x + w * 0.18;
  books.forEach((p, i) => {
    const bw = (9 + (i % 3) * 4) * s;
    ink.box(bx, shelf, -180, bw, (44 + ((i * 7) % 5) * 6) * s, 30, p, { ink: 1.2 });
    bx += bw + 1;
  });
  pot(ink, x + w * 0.74, shelf, -164, 0.9 * s, 'tall', 4);
  ink.box(x + w * 0.3, shelf + h * 0.18, -188, w * 0.3, h * 0.15, 6, 'white', { ink: 1.6 });
  ink.box(x + w * 0.33, shelf + h * 0.2, -182, w * 0.24, h * 0.11, 1, 'stripe1', { ink: 1.1 });
  disc(ink, x + w * 0.45, shelf + h * 0.25, -181, h * 0.032, 'red', 2, 20, 1.1);
  // little table with a moka
  const table = y + h * 0.27;
  ink.box(x + w * 0.44, table - 7, -140, w * 0.42, 7, 80, 'white', { ink: 1.5 });
  ink.box(x + w * 0.63, y, -104, 6, table - y - 7, 6, 'iron', { ink: 0 });
  const mx = x + w * 0.57;
  ink.lathe(mx, -98, [[table, 17 * s], [table + 19 * s, 12 * s], [table + 21 * s, 12 * s], [table + 44 * s, 17 * s]], 'stone', { sides: 8, ink: 1.4 });
  ink.lathe(mx, -98, [[table + 44 * s, 17 * s], [table + 51 * s, 5 * s], [table + 57 * s, 4 * s]], 'stoneDark', { sides: 8, ink: 1.3 });
  ink.path([[mx + 15 * s, table + 40 * s, -98], [mx + 28 * s, table + 38 * s, -98], [mx + 25 * s, table + 16 * s, -98]], 4.6);
  ink.lathe(x + w * 0.76, -92, [[table, 7 * s], [table + 15 * s, 10 * s]], 'red', { sides: 10, ink: 1.3 });
  group.add(ink.build());

  // the cat
  const cat = new Group();
  const rail = phone ? 78 : 92;
  const body = new Ink();
  body.lathe(0, 0, [[0, 17], [10, 21], [26, 18], [40, 11]], 'cat', { sides: 14, ink: 0 });
  body.box(-15, -2, 8, 9, 13, 10, 'cat', { ink: 0 });
  body.box(6, -2, 8, 9, 13, 10, 'cat', { ink: 0 });
  puff(body, 0, 20, 17, 7.5, 'white', 2, 9);
  cat.add(body.build());
  const head = new Group();
  const hd = new Ink();
  disc(hd, 0, 0, -8, 16.5, 'cat', 17, 22, 0);
  hd.tri([-15.5, 6, 2], [-4, 14, 2], [-14, 27, 0], 'cat');
  hd.tri([4, 14, 2], [15.5, 6, 2], [14, 27, 0], 'cat');
  hd.tri([-3, -5, 9.4], [3, -5, 9.4], [0, -8, 9.4], 'red');
  for (const k of [-1, 1]) for (const a of [-1.5, 1.5]) hd.line([k * 5, -6, 9.6], [k * 21, -6 + a * 2, 7], 0.9);
  head.add(hd.build());
  const eyes = [-6.3, 6.3].map((ex) => {
    const e = new Group();
    const g = new Ink();
    disc(g, 0, 0, 0, 4.1, 'catEye', 1.4, 14, 0.9);
    g.poly([[-1.1, -3.2, 1.8], [1.1, -3.2, 1.8], [1.1, 3.2, 1.8], [-1.1, 3.2, 1.8]], 'cat');
    e.add(g.build());
    e.position.set(ex, 1, 9.2);
    head.add(e);
    return e;
  });
  head.position.set(0, 50, 5);
  cat.add(head);
  const tail: Group[] = [];
  let parent: Group = cat;
  for (let i = 0; i < 6; i++) {
    const g = new Group();
    const t = new Ink();
    t.box(-3.6 + i * 0.25, -13, -3.6, 7.2 - i * 0.5, 15, 7.2, 'cat', { ink: 0 });
    g.add(t.build());
    g.position.set(i ? 0 : 15, i ? -12 : 6, i ? 0 : -8);
    parent.add(g);
    parent = g;
    tail.push(g);
  }
  cat.scale.setScalar(phone ? 0.86 : 1.06);
  cat.position.set(x - (phone ? -14 : 26), y + rail + 6, 70);
  group.add(cat);

  const look = new Spring(0, 0, 60, 12);
  const nod = new Spring(0, 0, 60, 12);
  let blink = 2;
  let flick = 0;
  let seen = 0;
  addEventListener('pointermove', (e) => {
    const [px, py] = stage.project(cat.position.x, cat.position.y + 50, 70);
    look.to = clamp((e.clientX + scrollX - px) / 420, -1, 1);
    nod.to = clamp((e.clientY + scrollY - py) / 420, -1, 1);
    seen = 4;
  }, { passive: true, signal });
  win.el.querySelector<HTMLButtonElement>('[data-cat]')?.addEventListener('click', () => {
    flick = 1.2;
    blink = 0;
    stage.wake();
  }, { signal });

  return {
    group,
    step(dt, now) {
      if (still) {
        look.set(look.to * 0.5);
        head.rotation.y = look.x * 0.5;
        return false;
      }
      seen -= dt;
      if (seen < 0) {
        look.to = Math.sin(now * 0.31) * 0.6;
        nod.to = Math.sin(now * 0.23) * 0.2;
      }
      look.step(dt);
      nod.step(dt);
      blink -= dt;
      if (blink < -0.16) blink = 1.6 + Math.random() * 3.6;
      flick = Math.max(0, flick - dt);
      head.rotation.set(nod.x * 0.3, look.x * 0.7, look.x * -0.1);
      for (const e of eyes) e.scale.y = blink < 0 ? 0.12 : 1;
      const busy = 1 + flick * 5;
      tail.forEach((g, i) => (g.rotation.z = Math.sin(now * (1.1 * busy) - i * 0.55) * (0.09 + i * 0.028) * (1 + flick * 0.6) + (i > 3 ? 0.2 : 0)));
      return true;
    },
  };
}

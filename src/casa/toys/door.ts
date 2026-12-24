// The front door. It opens when you ring any of the bells next to it.
import { Group } from 'three';
import { Ink } from '../ink';
import { disc, puff } from '../parts';
import { Spring } from '../springs';
import type { Setting, Toy } from './toy';

export function door({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const { x, y, w, h } = win;
  const fan = h * 0.17; // fixed window above the leaves
  const leafH = h - fan - 12;
  const lw = w / 2 - 2;

  const frame = new Ink();
  frame.lamp = win.lamp;
  frame.box(x, y + leafH, -24, w, 12, 16, 'shutter', { ink: 1.5 });
  const n = 7;
  for (let i = 1; i < n; i++) frame.box(x + (w * i) / n - 2, y + leafH + 12, -20, 4, fan, 5, 'iron', { ink: 0 });
  // the courtyard behind: a path, a tree and a bicycle shed roof
  frame.box(x + w * 0.62, y - 8, -170, 12, h * 0.42, 12, 'wood', { ink: 1.4 });
  for (const [dx, dy, r] of [[0, 0.5, 46], [-34, 0.44, 34], [36, 0.45, 36], [6, 0.62, 36], [-20, 0.58, 30]]) puff(frame, x + w * 0.62 + 6 + dx, y + h * dy, -168 + (dx % 7), r, dx % 4 ? 'leaf' : 'leafLight', dx + 40, 12);
  group.add(frame.build());

  const leaves = [0, 1].map((side) => {
    const leaf = new Group();
    const ink = new Ink();
    const X = (a: number) => (side ? -a : a);
    const box = (a: number, b: number, c: number, bw: number, bh: number, bd: number, p: Parameters<Ink['box']>[6], o: Parameters<Ink['box']>[7] = {}) => ink.box(Math.min(X(a), X(a + bw)), b, c, bw, bh, bd, p, o);
    box(0, 0, -6, lw, leafH, 12, 'shutter', { side: 'shutterEdge', ink: 1.8 });
    const m = lw * 0.13;
    for (const [b, t] of [[0.05, 0.3], [0.35, 0.62], [0.67, 0.95]]) {
      box(m, leafH * b, 6, lw - m * 2, leafH * (t - b), 4, 'shutterEdge', { ink: 1.4 });
      box(m * 1.9, leafH * b + m * 0.9, 10, lw - m * 3.8, leafH * (t - b) - m * 1.8, 2.5, 'shutter', { ink: 1.2 });
    }
    disc(ink, X(lw - m * 0.62), leafH * 0.485, 6, phone ? 6 : 8, 'yellow', 9, 18, 1.4);
    if (side) box(lw * 0.3, leafH * 0.3 + 5, 6, lw * 0.42, leafH * 0.035, 5, 'yellow', { ink: 1.2 });
    leaf.add(ink.build());
    leaf.position.set(side ? x + w : x, y, -12);
    group.add(leaf);
    return { leaf, turn: new Spring(0, 0, 42, 11), way: side ? 1 : -1 };
  });

  // the bicycle leans on the wall, if there is room for it
  const bike = new Ink();
  const wheel = (cx: number, cy: number, r: number) => {
    const ring = (k: number) => Array.from({ length: 34 }, (_, i) => [cx + Math.cos((i / 34) * 6.2832) * r * k, cy + Math.sin((i / 34) * 6.2832) * r * k, 30] as [number, number, number]);
    bike.path(ring(1), 4.2, true);
    bike.path(ring(0.9), 1.1, true);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      bike.line([cx, cy, 30], [cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, 30], 0.8);
    }
  };
  if (!phone && x > 300) {
    const r = 46;
    const bx = x - 236;
    const by = y + r - 2;
    const far = 128;
    wheel(bx, by, r);
    wheel(bx + far, by, r);
    const bb: [number, number, number] = [bx + 56, by - 3, 32];
    const seat: [number, number, number] = [bx + 40, by + 62, 32];
    const headTop: [number, number, number] = [bx + 104, by + 66, 32];
    const headLow: [number, number, number] = [bx + 109, by + 48, 32];
    const hubA: [number, number, number] = [bx, by, 32];
    const hubB: [number, number, number] = [bx + far, by, 32];
    const tube = (a: [number, number, number], b: [number, number, number], q = 5) => bike.line(a, b, q);
    tube(hubA, bb); tube(hubA, seat, 4); tube(bb, [bx + 36, by + 76, 32]); tube(seat, headTop); tube(bb, headLow); tube(headTop, headLow, 6); tube(headLow, hubB, 5);
    tube(headTop, [bx + 101, by + 82, 32], 4);
    tube([bx + 101, by + 82, 32], [bx + 120, by + 88, 32], 4.5);
    bike.box(bx + 20, by + 76, 26, 34, 7, 14, 'wood', { ink: 1.4 });
    disc(bike, bb[0], bb[1], 30, 11, 'red', 4, 18, 1.6);
    bike.line(bb, [bb[0] + 14, bb[1] - 14, 36], 3.4);
    bike.box(bb[0] + 8, bb[1] - 18, 32, 15, 4, 8, 'iron', { ink: 0 });
    // basket with bread
    bike.box(bx + 104, by + 84, 16, 44, 30, 32, 'wood', { ink: 1.4 });
    for (let i = 1; i < 5; i++) bike.line([bx + 104 + i * 8.8, by + 84, 48.4], [bx + 104 + i * 8.8, by + 114, 48.4], 0.9);
    bike.line([bx + 104, by + 99, 48.4], [bx + 148, by + 99, 48.4], 0.9);
    bike.box(bx + 116, by + 104, 24, 9, 34, 9, 'orange', { ink: 1.3 });
    bike.box(bx + 129, by + 100, 26, 9, 30, 9, 'plaster', { ink: 1.3 });
  }
  group.add(bike.build());

  let light = 0;
  const bells = document.querySelectorAll<HTMLElement>('[data-bell]');
  const open = (v: number) => () => {
    light = v;
    for (const l of leaves) {
      l.turn.to = v;
      if (still) l.turn.set(v);
    }
    stage.wake();
  };
  for (const b of bells) {
    b.addEventListener('pointerenter', open(1), { signal });
    b.addEventListener('pointerleave', open(0), { signal });
    b.addEventListener('focus', open(1), { signal });
    b.addEventListener('blur', open(0), { signal });
  }

  return {
    group,
    glow: () => light,
    step(dt) {
      let on = false;
      for (const l of leaves) {
        if (l.turn.step(dt)) on = true;
        l.leaf.rotation.y = -l.way * l.turn.x * 1.25;
      }
      return on;
    },
  };
}

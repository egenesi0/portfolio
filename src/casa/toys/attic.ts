// The three rooms under the roof. One of Tegola's robots runs from room to room and looks out,
// and you can bonk it from here too. It never stays anywhere for long.
import { Group } from 'three';
import { Ink } from '../ink';
import { disc } from '../parts';
import { EYE_AT, robotHead } from '../robot';
import { clamp, Spring } from '../springs';
import { EYE } from '../stage';
import { later, pick, type Setting, type Toy } from './toy';

const DEEP = -64; // behind the thickness of the wall, so the sill hides it when it ducks

export function attic({ win, mates, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const s = phone ? 0.76 : 1;

  // The visitor stands in the middle of the page, so what is far inside a room at the side slips out of its window.
  // This gives the place where a thing has to be to show up at `x`.
  const middle = document.documentElement.clientWidth / 2;
  const behind = (x: number, z: number) => middle + ((x - middle) * (EYE - z)) / EYE;

  // A bare bulb in every room, and what the robots have taken: a few tiles, a pile of tiles, a ladder.
  mates.forEach(({ x, y, w, h, lamp }, i) => {
    const ink = new Ink();
    ink.lamp = lamp;
    const floor = y - 8;
    const pile = (px: number, n: number, z: number) => {
      const at = behind(px, z);
      for (let k = 0; k < n; k++) ink.box(at + (k % 2) * 4 * s, floor + k * 9 * s, z, 42 * s, 9 * s, 34, k % 3 ? 'roof' : 'roofLight', { side: 'roofUnder', ink: 1.3 });
    };
    if (i === 0) pile(x + w * 0.42, 4, -150);
    if (i === 1) {
      pile(x + w * 0.1, 6, -150);
      pile(x + w * 0.52, 3, -120);
    }
    if (i === 2) {
      const z = -160;
      const wide = 38 * s;
      const from = behind(x + w / 2, z) - wide / 2;
      const top = y + h + 16;
      for (const a of [0, wide - 6 * s]) ink.box(from + a, floor, z, 6 * s, top - floor, 6, 'wood', { ink: 1.3 });
      for (let v = floor + 16 * s; v < top; v += 18 * s) ink.box(from + 6 * s, v, z + 1, wide - 12 * s, 5 * s, 4, 'wood', { ink: 1.1 });
    }
    const cx = behind(x + w * (i === 2 ? 0.82 : 0.5), -110);
    ink.line([cx, y + h + 16, -110], [cx, y + h - 9 * s, -110], 1.6);
    disc(ink, cx, y + h - 15 * s, -112, 6.5 * s, 'yellow', 4, 16, 1.2);
    group.add(ink.build());
  });

  const robot = new Group();
  const { head, eye } = robotHead(win.lamp);
  const chest = new Ink();
  chest.lamp = win.lamp;
  chest.box(-15, -42, -9, 30, 43, 18, 'robot', { ink: 1.4 });
  robot.add(head, chest.build());
  group.add(robot);

  const UP = 5 * s;
  const DOWN = -96 * s;
  const rise = new Spring(still ? UP : DOWN, UP, 190, 19);
  const squash = new Spring(1, 1, 320, 14);
  const lean = new Spring(0, 0, 90, 13);
  const ex = new Spring(0, 0, 90, 14);
  const ey = new Spring(0, 0, 90, 14);
  let at = 0;
  let up = true;
  let wait = 6;
  let flat = 0; // how long it stays squashed before it drops
  let seen = 0;
  let hand = -1; // the window that can be pressed

  const place = () => {
    const { x, y, w } = mates[at];
    robot.position.set(behind(x + w / 2, DEEP), y + rise.x, DEEP);
    robot.rotation.z = lean.x;
    robot.scale.set(s * (2 - squash.x), s * squash.x, s);
    robot.visible = up || rise.x > DOWN + 2;
    eye.position.set(EYE_AT[0] + ex.x, EYE_AT[1] + ey.x, EYE_AT[2]);
    const now = up ? at : -1;
    if (now === hand) return;
    hand = now;
    mates.forEach((m, i) => (m.el.style.cursor = i === hand ? 'pointer' : ''));
  };
  const show = () => {
    at = pick(mates.map((_, i) => i).filter((i) => i !== at));
    up = true;
    wait = 5 + Math.random() * 4;
    rise.set(still ? UP : DOWN);
    rise.to = UP;
    lean.x = (Math.random() - 0.5) * 0.5;
    place();
  };
  const duck = (pause: number) => {
    up = false;
    wait = pause;
    rise.to = DOWN;
  };
  const bonk = () => {
    if (!up) return false;
    if (still) {
      up = false;
      rise.set(DOWN);
      place();
      later(1200, signal, () => {
        show();
        stage.wake();
      });
    } else {
      squash.x = 0.4;
      flat = 0.13;
      lean.v = Math.random() < 0.5 ? 5 : -5;
      up = false;
      wait = 1.5 + Math.random();
    }
    mates[at].el.dispatchEvent(new CustomEvent('bonk', { bubbles: true }));
    stage.wake();
    return true;
  };
  mates.forEach((m, i) => m.el.addEventListener('click', () => i === at && bonk(), { signal }));
  signal.addEventListener('abort', () => mates.forEach((m) => (m.el.style.cursor = '')), { once: true });

  addEventListener('pointermove', (e) => {
    const [px, py] = stage.project(robot.position.x, robot.position.y + 30 * s, DEEP);
    const dx = e.clientX + scrollX - px;
    const dy = e.clientY + scrollY - py;
    const far = Math.hypot(dx, dy) || 1;
    ex.to = (dx / far) * Math.min(9, far / 12);
    ey.to = (-dy / far) * Math.min(6, far / 14);
    seen = 4;
  }, { passive: true, signal });
  place();

  return {
    group,
    bonk,
    step(dt, now) {
      if (still) return false;
      seen -= dt;
      if (seen < 0) {
        ex.to = Math.sin(now * 0.9) * 8;
        ey.to = 0;
      }
      if (flat > 0) {
        flat -= dt;
        squash.v = 0;
        if (flat <= 0) rise.to = DOWN;
      }
      wait -= dt;
      if (wait < 0) {
        if (up) duck(0.7);
        else show();
      }
      lean.to = clamp(ex.x / 90, -0.08, 0.08);
      for (const spring of [rise, squash, lean, ex, ey]) spring.step(dt);
      place();
      return true;
    },
  };
}

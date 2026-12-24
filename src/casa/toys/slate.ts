// Slate: a week on a washing line. Every cloth is a block of time, long blocks are long cloths. Drag them to another day.
import { Group, Matrix4, Vector3 } from 'three';
import { Ink } from '../ink';
import { chance } from '../parts';
import type { Paint } from '../paints';
import { clamp, Spring } from '../springs';
import type { Setting, Toy } from './toy';

const PARTS = 4;
const OUT = 58; // the line hangs this far from the wall
const LIFT = 22; // and a cloth in your hand is this much nearer
const PAINT: Paint[] = ['denim', 'white', 'orange', 'leafLight', 'yellow'];
const HOURS = [5, 8, 3, 4, 6];

/** The day each cloth hangs on. The week stays as it was left when the house is built again. */
const hung: number[] = [];

export function slate({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const slots = phone ? 5 : 7;
  const line = win.y + win.h;
  const pitch = win.w / slots;
  const sag = (x: number) => {
    const t = clamp((x - win.x) / win.w);
    return line - 26 * 4 * t * (1 - t) * (phone ? 0.5 : 1);
  };
  const rope = new Ink();
  const n = 26;
  const ends = phone ? 14 : 120;
  const over = (t: number) => win.x - ends + (win.w + ends * 2) * t;
  for (let i = 0; i < n; i++) rope.line([over(i / n), sag(over(i / n)), OUT], [over((i + 1) / n), sag(over((i + 1) / n)), OUT], 2);
  // a hook and a pulley at each end
  for (const s of [0, 1]) {
    const x = over(s);
    rope.box(x - 3, line - 3, 0, 6, 6, OUT, 'iron', { ink: 0 });
    rope.box(x - 7, line - 12, 0, 14, 24, 5, 'stoneDark', { ink: 1.3 });
  }
  group.add(rope.build());

  const handles = [...win.el.querySelectorAll<HTMLElement>('[data-cloth]')].filter((el) => el.offsetParent !== null);
  const wide = pitch * (phone ? 0.86 : 0.8);
  const unit = (win.h - 60) / 8;
  const cloths = handles.map((el, i) => {
    const long = unit * HOURS[i % 5];
    const w = wide;
    const root = new Group();
    const segs: Group[] = [];
    let parent = root;
    for (let k = 0; k < PARTS; k++) {
      const seg = new Group();
      const h = long / PARTS;
      const ink = new Ink();
      const paint = PAINT[i % 5];
      ink.poly([[-w / 2, -h, 0], [w / 2, -h, 0], [w / 2, 0, 0], [-w / 2, 0, 0]], paint);
      ink.poly([[w / 2, -h, -1.5], [-w / 2, -h, -1.5], [-w / 2, 0, -1.5], [w / 2, 0, -1.5]], paint);
      ink.line([-w / 2, 0, 0], [-w / 2, -h, 0], 1.5);
      ink.line([w / 2, 0, 0], [w / 2, -h, 0], 1.5);
      // hem and folds
      if (k === PARTS - 1) {
        ink.line([-w / 2, -h, 0], [w / 2, -h, 0], 1.6);
        ink.line([-w / 2, -h + 8, 0.4], [w / 2, -h + 8, 0.4], 0.9);
      }
      // on a phone the word takes the whole width of the cloth, so there are no folds beside it
      const plain = phone && (k === PARTS / 2 - 1 || k === PARTS / 2);
      for (const f of plain ? [] : [0.1, 0.87]) if (chance(i * 5 + k + f * 9) > 0.32) ink.line([w * (f - 0.5), k ? 0 : -9, 0.4], [w * (f - 0.5 + 0.02), -h * (0.4 + chance(i + k) * 0.6), 0.4], 0.9);
      if (k === 0) {
        ink.line([-w / 2, 0, 0], [w / 2, 0, 0], 1.6);
        for (const s of [-1, 1]) ink.box(s * w * 0.36 - 3, -13, -4, 6, 22, 9, 'wood', { ink: 1.2 });
      }
      seg.add(ink.build());
      seg.matrixAutoUpdate = false;
      parent.add(seg);
      parent = seg;
      segs.push(seg);
    }
    group.add(root);
    return { el, root, segs, long, slot: 0, x: new Spring(0, 0, 150, 18), sway: new Spring(0, 0, 38, 4), swing: new Spring(0, 0, 30, 3.4), lift: new Spring(0, 0, 300, 26), held: false, finger: 0, id: i };
  });
  const slant = new Matrix4();
  const middle = new Vector3();
  const center = (slot: number) => win.x + pitch * (slot + 0.5);
  const start = phone ? [0, 1, 3, 4] : [0, 1, 3, 4, 6];
  const free = Array.from({ length: slots }, (_, i) => i);
  cloths.forEach((c, i) => {
    // on its day, or on the nearest one that is free where the week is shorter
    const day = hung[i] ?? start[i] ?? i;
    free.sort((a, b) => Math.abs(a - day) - Math.abs(b - day));
    c.slot = free.shift()!;
    c.x.set(center(c.slot));
    c.el.inert = false; // without the drawing there is nothing to drag
  });

  const days = (win.el.dataset.days ?? '').split(',');
  const move = (c: (typeof cloths)[number], to: number, tell = true) => {
    to = clamp(to, 0, slots - 1);
    if (to === c.slot) return;
    const other = cloths.find((o) => o !== c && o.slot === to);
    if (other) {
      other.slot = c.slot;
      other.x.to = center(other.slot);
      if (still || tell) other.x.set(other.x.to); // with the keyboard both are there at once
    }
    c.slot = to;
    for (const o of cloths) hung[o.id] = o.slot;
    if (tell) win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'moved', what: c.el.textContent, day: days[to] } }));
  };

  for (const c of cloths) {
    let grab = 0;
    let lastX = 0;
    let lastT = 0;
    let speed = 0;
    c.el.addEventListener('pointerdown', (e) => {
      if (e.button || c.held) return;
      c.held = true;
      c.finger = e.pointerId;
      grab = e.clientX - c.x.x;
      lastX = e.clientX;
      lastT = e.timeStamp;
      speed = 0;
      if (!still) c.lift.to = LIFT;
      c.el.setPointerCapture(e.pointerId);
      c.el.dataset.held = '';
      stage.wake();
    }, { signal });
    c.el.addEventListener('pointermove', (e) => {
      if (!c.held || e.pointerId !== c.finger) return;
      const x = clamp(e.clientX - grab, win.x, win.x + win.w);
      c.x.to = x;
      c.x.x = x;
      c.x.v = 0;
      if (!still) c.sway.v += clamp((e.clientX - lastX) * -0.055, -1.4, 1.4);
      const gap = e.timeStamp - lastT;
      if (gap > 0) speed += (((e.clientX - lastX) / gap) * 1000 - speed) * Math.min(1, gap / 40);
      lastX = e.clientX;
      lastT = e.timeStamp;
      const slot = clamp(Math.floor((x - win.x) / pitch), 0, slots - 1);
      if (slot !== c.slot) move(c, slot, false);
      stage.wake();
    }, { signal });
    const drop = (e: PointerEvent) => {
      if (!c.held || e.pointerId !== c.finger) return; // a second finger changes nothing
      c.held = false;
      delete c.el.dataset.held;
      c.lift.to = 0;
      c.x.to = center(c.slot);
      if (still) c.x.set(c.x.to);
      else if (e.timeStamp - lastT < 80) c.x.v = clamp(speed, -1200, 1200); // it keeps the push of the hand
      win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'moved', what: c.el.textContent, day: days[c.slot] } }));
      stage.wake();
    };
    c.el.addEventListener('pointerup', drop, { signal });
    c.el.addEventListener('pointercancel', drop, { signal });
    c.el.addEventListener('lostpointercapture', drop, { signal });
    c.el.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // those belong to the browser
      e.preventDefault();
      move(c, c.slot + way);
      c.x.set(center(c.slot));
      stage.wake();
    }, { signal });
  }

  return {
    group,
    step(dt, now) {
      let on = false;
      for (const c of cloths) {
        if (c.x.step(dt) && !c.held) {
          on = true;
          if (!still) c.sway.v -= c.x.v * dt * 0.006;
        }
        if (!still) {
          // a light wind that comes and goes
          const gust = Math.sin(now * 0.55 + c.id * 0.9) * 0.5 + Math.sin(now * 1.3 + c.id * 1.7) * 0.25;
          c.swing.to = 0.05 + gust * 0.075;
        }
        for (const s of [c.sway, c.swing, c.lift]) if (s.step(dt)) on = true;
        const y = sag(c.x.x);
        const z = OUT + c.lift.x;
        c.root.position.set(c.x.x, y, z);
        const tilt = clamp(c.sway.x, -0.5, 0.5) * 0.35;
        c.root.rotation.z = tilt;
        c.segs.forEach((s, k) => {
          // Every part slants a little more than the one above. Cloth slants, it does not turn, and so the seams stay closed.
          const wave = k && !still ? Math.sin(now * 1.6 + c.id + k * 0.9) * 0.035 : 0;
          slant.makeShear(0, 0, k ? clamp(c.sway.x, -0.6, 0.6) * -0.22 : 0, 0, 0, 0);
          s.matrix.makeRotationX(-(c.swing.x + wave)).multiply(slant).setPosition(0, k ? -c.long / PARTS : 0, 0);
        });
        // The word is printed on the cloth: it goes where the middle of the cloth goes.
        c.root.updateMatrixWorld(true);
        middle.setFromMatrixPosition(c.segs[PARTS / 2].matrixWorld);
        const [px, py] = stage.project(middle.x, middle.y, middle.z);
        c.el.style.transform = `translate(${px - win.x}px, ${py + win.y + win.h}px) translate(-50%, -50%) rotate(${-tilt}rad)`;
        c.el.style.width = `${wide}px`;
        c.el.style.height = `${c.long}px`;
      }
      return on || !still;
    },
  };
}
